// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title MiniMarketEscrow
/// @notice Escrow for MiniPay and web buyers with explicit TVL and total volume metrics.
contract MiniMarketEscrow is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    /// @notice Lifecycle states for an escrow deal.
    enum EscrowStatus {
        /// @dev Slot has never been written.
        None,
        /// @dev Buyer has funded the escrow; awaiting release, refund, or dispute.
        Funded,
        /// @dev Buyer released funds to the seller.
        Released,
        /// @dev Funds were refunded to the buyer.
        Refunded,
        /// @dev A party opened a dispute; awaiting arbiter resolution.
        Disputed,
        /// @dev Arbiter resolved the dispute in favor of the seller.
        ResolvedToSeller,
        /// @dev Arbiter resolved the dispute in favor of the buyer.
        ResolvedToBuyer
    }

    /// @notice Stored escrow deal record.
    struct Escrow {
        address buyer;
        address seller;
        address arbiter;
        address token;
        uint256 amount;
        bytes32 dealHash;
        uint64 createdAt;
        EscrowStatus status;
    }

    /// @notice Total number of escrows ever created (also serves as the next escrow id).
    uint256 public totalEscrows;
    /// @notice Total number of escrows that have been released, refunded, or resolved.
    uint256 public totalClosedEscrows;
    /// @notice Current CELO value locked in active escrows.
    uint256 public tvlNative;
    /// @notice Lifetime CELO volume settled through the contract.
    uint256 public totalVolumeNative;

    /// @notice Current value of each ERC20 token locked in active escrows.
    mapping(address token => uint256 amount) public tvlByToken;
    /// @notice Lifetime volume of each ERC20 token settled through the contract.
    mapping(address token => uint256 amount) public totalVolumeByToken;
    /// @notice Stored escrow records keyed by escrow id.
    mapping(uint256 escrowId => Escrow escrow) public escrows;

    /// @notice Emitted when a new escrow is created and funded.
    event EscrowCreated(
        uint256 indexed escrowId,
        address indexed buyer,
        address indexed seller,
        address token,
        uint256 amount,
        address arbiter,
        bytes32 dealHash
    );
    /// @notice Emitted when a counterparty opens a dispute on a funded escrow.
    event EscrowDisputed(uint256 indexed escrowId, address indexed raisedBy);
    /// @notice Emitted when an escrow is settled (released, refunded, or resolved).
    event EscrowSettled(
        uint256 indexed escrowId,
        EscrowStatus indexed status,
        address indexed recipient,
        address token,
        uint256 amount
    );

    /// @param initialOwner_ Address that will own the contract and act as default arbiter.
    constructor(address initialOwner_) Ownable(initialOwner_) {
        require(initialOwner_ != address(0), "OWNER_ZERO");
    }

    /// @notice Locks native CELO into a new escrow for `seller` with optional `arbiter`.
    /// @param seller Recipient address for the released funds.
    /// @param arbiter Address authorized to resolve disputes; defaults to the owner when zero.
    /// @param dealHash Off-chain deal identifier hashed by the buyer.
    /// @return escrowId Newly assigned escrow id.
    function createNativeEscrow(
        address seller,
        address arbiter,
        bytes32 dealHash
    ) external payable nonReentrant returns (uint256 escrowId) {
        require(msg.value > 0, "AMOUNT_ZERO");
        require(seller != address(0), "SELLER_ZERO");

        escrowId = _createEscrow(
            msg.sender,
            seller,
            arbiter == address(0) ? owner() : arbiter,
            address(0),
            msg.value,
            dealHash
        );

        tvlNative += msg.value;
    }

    /// @notice Locks `amount` of ERC20 `token` into a new escrow for `seller`.
    /// @dev Caller must have approved the contract to spend at least `amount` of `token` first.
    /// @param seller Recipient address for the released funds.
    /// @param arbiter Address authorized to resolve disputes; defaults to the owner when zero.
    /// @param token ERC20 token address used for funding.
    /// @param amount Token amount in the token's smallest unit.
    /// @param dealHash Off-chain deal identifier hashed by the buyer.
    /// @return escrowId Newly assigned escrow id.
    function createTokenEscrow(
        address seller,
        address arbiter,
        address token,
        uint256 amount,
        bytes32 dealHash
    ) external nonReentrant returns (uint256 escrowId) {
        require(amount > 0, "AMOUNT_ZERO");
        require(seller != address(0), "SELLER_ZERO");
        require(token != address(0), "TOKEN_ZERO");

        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);

        escrowId = _createEscrow(
            msg.sender,
            seller,
            arbiter == address(0) ? owner() : arbiter,
            token,
            amount,
            dealHash
        );

        tvlByToken[token] += amount;
    }

    /// @notice Buyer-only action that releases the escrow funds to the seller.
    function release(uint256 escrowId) external nonReentrant {
        Escrow storage escrow = _escrowFunded(escrowId);
        require(msg.sender == escrow.buyer, "ONLY_BUYER");

        _settleToSeller(escrowId, EscrowStatus.Released);
    }

    /// @notice Refunds the escrow to the buyer. Callable by the seller, arbiter, or owner.
    function refund(uint256 escrowId) external nonReentrant {
        Escrow storage escrow = _escrowFunded(escrowId);
        require(msg.sender == escrow.seller || msg.sender == escrow.arbiter || msg.sender == owner(), "NOT_AUTHORIZED");

        _settleToBuyer(escrowId, EscrowStatus.Refunded);
    }

    /// @notice Marks a funded escrow as disputed. Callable by either counterparty.
    function openDispute(uint256 escrowId) external {
        Escrow storage escrow = _escrowFunded(escrowId);
        require(msg.sender == escrow.buyer || msg.sender == escrow.seller, "ONLY_PARTIES");

        escrow.status = EscrowStatus.Disputed;
        emit EscrowDisputed(escrowId, msg.sender);
    }

    /// @notice Resolves a disputed escrow by paying the seller or refunding the buyer.
    /// @param releaseToSeller True to release funds to the seller, false to refund the buyer.
    function resolveDispute(uint256 escrowId, bool releaseToSeller) external nonReentrant {
        Escrow storage escrow = escrows[escrowId];
        require(escrow.status == EscrowStatus.Disputed, "NOT_DISPUTED");
        require(msg.sender == escrow.arbiter || msg.sender == owner(), "ONLY_ARBITER");

        if (releaseToSeller) {
            _settleToSeller(escrowId, EscrowStatus.ResolvedToSeller);
        } else {
            _settleToBuyer(escrowId, EscrowStatus.ResolvedToBuyer);
        }
    }

    /// @notice Returns aggregate escrow metrics for the marketplace dashboard.
    /// @param token Stable token address to scope token TVL and volume to.
    /// @return escrowCount Total escrows ever created.
    /// @return closedCount Total escrows that have been released, refunded, or resolved.
    /// @return nativeTvl Current CELO value locked in active escrows.
    /// @return nativeVolume Lifetime CELO volume settled through the contract.
    /// @return tokenTvl Current value of `token` locked in active escrows.
    /// @return tokenVolume Lifetime volume of `token` settled through the contract.
    function marketSnapshot(address token)
        external
        view
        returns (
            uint256 escrowCount,
            uint256 closedCount,
            uint256 nativeTvl,
            uint256 nativeVolume,
            uint256 tokenTvl,
            uint256 tokenVolume
        )
    {
        escrowCount = totalEscrows;
        closedCount = totalClosedEscrows;
        nativeTvl = tvlNative;
        nativeVolume = totalVolumeNative;
        tokenTvl = tvlByToken[token];
        tokenVolume = totalVolumeByToken[token];
    }

    /// @dev Allocates a new escrow id, stores the deal, and emits EscrowCreated.
    function _createEscrow(
        address buyer,
        address seller,
        address arbiter,
        address token,
        uint256 amount,
        bytes32 dealHash
    ) internal returns (uint256 escrowId) {
        require(arbiter != address(0), "ARBITER_ZERO");

        escrowId = ++totalEscrows;
        escrows[escrowId] = Escrow({
            buyer: buyer,
            seller: seller,
            arbiter: arbiter,
            token: token,
            amount: amount,
            dealHash: dealHash,
            createdAt: uint64(block.timestamp),
            status: EscrowStatus.Funded
        });

        emit EscrowCreated(escrowId, buyer, seller, token, amount, arbiter, dealHash);
    }

    /// @dev Settles an escrow to the seller, updating TVL, volume, and status.
    function _settleToSeller(uint256 escrowId, EscrowStatus status) internal {
        Escrow storage escrow = escrows[escrowId];
        _decreaseTvl(escrow.token, escrow.amount);
        _increaseVolume(escrow.token, escrow.amount);
        totalClosedEscrows += 1;
        escrow.status = status;
        _transferValue(escrow.token, payable(escrow.seller), escrow.amount);

        emit EscrowSettled(escrowId, status, escrow.seller, escrow.token, escrow.amount);
    }

    /// @dev Settles an escrow back to the buyer, updating TVL, volume, and status.
    function _settleToBuyer(uint256 escrowId, EscrowStatus status) internal {
        Escrow storage escrow = escrows[escrowId];
        _decreaseTvl(escrow.token, escrow.amount);
        _increaseVolume(escrow.token, escrow.amount);
        totalClosedEscrows += 1;
        escrow.status = status;
        _transferValue(escrow.token, payable(escrow.buyer), escrow.amount);

        emit EscrowSettled(escrowId, status, escrow.buyer, escrow.token, escrow.amount);
    }

    /// @dev Subtracts `amount` from the TVL bucket matching `token` (native or ERC20).
    function _decreaseTvl(address token, uint256 amount) internal {
        if (token == address(0)) {
            tvlNative -= amount;
        } else {
            tvlByToken[token] -= amount;
        }
    }

    /// @dev Adds `amount` to the lifetime volume bucket matching `token` (native or ERC20).
    function _increaseVolume(address token, uint256 amount) internal {
        if (token == address(0)) {
            totalVolumeNative += amount;
        } else {
            totalVolumeByToken[token] += amount;
        }
    }

    /// @dev Transfers `amount` of `token` (or native CELO when token is zero) to `recipient`.
    function _transferValue(address token, address payable recipient, uint256 amount) internal {
        if (token == address(0)) {
            (bool sent, ) = recipient.call{value: amount}("");
            require(sent, "NATIVE_TRANSFER_FAILED");
        } else {
            IERC20(token).safeTransfer(recipient, amount);
        }
    }

    /// @dev Loads an escrow and reverts unless it exists and is still in the Funded state.
    function _escrowFunded(uint256 escrowId) internal view returns (Escrow storage escrow) {
        escrow = escrows[escrowId];
        require(escrow.buyer != address(0), "ESCROW_MISSING");
        require(escrow.status == EscrowStatus.Funded, "ESCROW_NOT_FUNDED");
    }
}
