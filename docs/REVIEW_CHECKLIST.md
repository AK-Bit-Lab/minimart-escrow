# Review Checklist

Comprehensive QA review checklist for MiniMarket Escrow. Run through these checks before each production release.

## Allowance & Approval

- [ ] Reduce token allowance below the escrow amount after checkout loads — confirm the funding action refreshes allowance before enabling payment
- [ ] Verify the approval copy names the escrow contract spender
- [ ] Confirm approval amount matches the exact token amount displayed
- [ ] Check that approval reuse does not bypass allowance refresh
- [ ] Cancel an approval mid-flow — confirm the UI recovers gracefully
- [ ] Switch payment token after approval — confirm allowance refreshes

## API & Order Validation

- [ ] Submit or load an order reference with malformed characters — confirm validation blocks the invalid order id
- [ ] Verify no internal route or contract payload is exposed in error messages
- [ ] Test unsupported HTTP methods on order API endpoints — confirm proper rejection
- [ ] Submit an order with an invalid token address — confirm proper error handling
- [ ] Submit an order with an excessively large note — confirm truncation or rejection

## Arbiter Actions

- [ ] Arbiter address displays with correct checksum
- [ ] Arbiter address case sensitivity is handled correctly
- [ ] Arbiter can open a dispute confirmation dialog
- [ ] Arbiter cannot resolve without evidence
- [ ] Arbiter evidence links are properly formatted and clickable
- [ ] Arbiter mobile action buttons wrap correctly on small screens
- [ ] Arbiter notes are properly saved and displayed
- [ ] Arbiter resolution denial copy is clear and accurate
- [ ] Arbiter resolution split copy is clear and accurate
- [ ] Arbiter resolution refreshes correctly after action
- [ ] Arbiter role switch between buyer/seller/arbiter works correctly
- [ ] Arbiter wallet denial shows appropriate messaging
- [ ] Arbiter wallet switch mid-dispute is handled correctly
- [ ] Arbiter decision copy is clear and unambiguous

## Buyer Actions

- [ ] Buyer address displays with correct checksum
- [ ] Buyer cannot cancel after funding
- [ ] Buyer cancel copy is clear
- [ ] Buyer contact link is properly formatted
- [ ] Buyer contact info is properly redacted when needed
- [ ] Buyer funding refresh works after network return
- [ ] Buyer refund confirmation dialog is clear
- [ ] Buyer release denial copy is accurate
- [ ] Buyer release visibility is correct based on escrow state
- [ ] Buyer-seller address swap is prevented
- [ ] Buyer-seller same address is blocked
- [ ] Buyer wallet denial shows appropriate messaging

## Checkout Flow

- [ ] Address paste works correctly in checkout
- [ ] Copy overflow is handled on small screens
- [ ] Focus order follows logical tab sequence
- [ ] Token address lock prevents switching after checkout
- [ ] Paste address is properly trimmed and validated

## Contact & Links

- [ ] Contact link protocol is validated (https only)
- [ ] Counterparty contact empty state is handled
- [ ] Counterparty identity is properly trimmed
- [ ] Support link visibility is correct based on context

## Contract Verification

- [ ] Contract address matches environment configuration
- [ ] Contract address env case mismatch is handled
- [ ] Contract event index order is correct
- [ ] Contract event names match the ABI
- [ ] Contract fee recipient is correct
- [ ] Contract missing actions are properly handled
- [ ] Contract network label is accurate
- [ ] Contract owner copy is correct
- [ ] Contract TVL overflow is handled
- [ ] Contract volume reset is handled correctly
- [ ] Contract bytecode matches expected deployment

## Deployment

- [ ] ABI sync is verified between frontend and contract
- [ ] Owner renounce is confirmed if applicable
- [ ] Compiler version matches Remix deployment
- [ ] Environment token pair is correct for the network
- [ ] Production domain is verified
- [ ] Production env snapshot is current
- [ ] Vercel preview deployment is verified

## Disputes

- [ ] Account switch during dispute is handled
- [ ] Dispute button is disabled when appropriate
- [ ] Dispute cancel recovery works
- [ ] Dispute deadline display is accurate
- [ ] Evidence download works correctly
- [ ] Evidence empty state is handled
- [ ] Evidence file name case is preserved
- [ ] Evidence link copy works
- [ ] Evidence offline queue works
- [ ] Evidence order is maintained
- [ ] Evidence redaction is applied where needed
- [ ] Focus returns correctly after dispute modal
- [ ] Modal scroll lock works on mobile
- [ ] Note length boundary is enforced
- [ ] Note private field is respected
- [ ] Dispute readiness check passes
- [ ] Resolution account lock prevents switching
- [ ] Resolution button is properly enabled/disabled
- [ ] Denied resolution retry works
- [ ] Resolution finality is enforced
- [ ] Resolution refresh works after action
- [ ] Resolution support ID is displayed
- [ ] Status badge is accurate
- [ ] Dispute cannot be opened after release

## Duplicate & Race Conditions

- [ ] Duplicate fund guard prevents double funding
- [ ] Duplicate order ID is rejected
- [ ] Duplicate submit is prevented
- [ ] Duplicate event deduplication works
- [ ] Token allowance race condition is handled
- [ ] Stale order recovery works

## Escrow Core

- [ ] Amount blur format is correct
- [ ] Amount decimal handling is correct
- [ ] Amount leading zero is handled
- [ ] Amount max boundary is enforced
- [ ] Amount leading decimal is handled
- [ ] Card skeleton loading state is correct
- [ ] Contract mismatch banner shows when appropriate
- [ ] Fee quote stale state is handled
- [ ] Fee refresh on token change works
- [ ] Fund button safe area is respected on mobile
- [ ] History empty filter state is handled
- [ ] Link QR parity is maintained
- [ ] Offline retry works
- [ ] Participant checksum copy works
- [ ] Participant role is correctly identified
- [ ] Pending tx link is clickable
- [ ] Receipt download after refresh works
- [ ] Share cancel works
- [ ] Support handoff is smooth
- [ ] Token icon fallback works
- [ ] Funding hash copy feedback works
- [ ] Release recipient refresh works

## Evidence

- [ ] Caption newline is preserved
- [ ] Download filename is correct
- [ ] File type validation works
- [ ] Upload abort is handled
- [ ] Upload retry works
- [ ] Upload size limit is enforced
- [ ] Empty evidence state is handled
- [ ] Evidence link fragment stripping works

## Fees & Tokens

- [ ] Fee currency is correct
- [ ] Token symbol case is preserved
- [ ] Token symbol fallback works
- [ ] Token list order is correct
- [ ] Token balance refresh works
- [ ] Token decimals are correct
- [ ] Stable token decimal rounding is correct
- [ ] Payment token switch updates balance display

## Funding

- [ ] Approval cancel is handled
- [ ] Approval amount display is correct
- [ ] Approval reuse is prevented
- [ ] Approval spender address is correct
- [ ] Funding approval cancel works
- [ ] Underpayment copy is clear
- [ ] Overpayment copy is clear
- [ ] Partial payment copy is clear

## Loading & Error States

- [ ] Loading states are properly displayed
- [ ] Error copy is clear and actionable
- [ ] Transaction revert copy is helpful
- [ ] Readonly mode copy is clear

## MiniPay

- [ ] Network check works correctly
- [ ] Reconnect order works after MiniPay session
- [ ] MiniPay escrow smoke test passes
- [ ] Native gas warning is displayed when needed

## Mobile & Safe Areas

- [ ] Mobile safe area actions are properly positioned
- [ ] Mobile card actions are accessible
- [ ] Checkout safe area actions are correct

## Order Management

- [ ] Order amount leading decimal is handled
- [ ] Order API invalid token is rejected
- [ ] Order API large note is handled
- [ ] Order draft storage quota is enforced
- [ ] Order ID copy feedback works
- [ ] Order link share title is correct
- [ ] Order link works without wallet
- [ ] Order note length is enforced
- [ ] Order note sanitization works
- [ ] Order restore after refresh works
- [ ] Order share expired state is handled
- [ ] Order total format is correct
- [ ] Order total locale is correct
- [ ] Order URL invalid status is handled
- [ ] Order URL missing ID is handled
- [ ] Order status late event is handled
- [ ] Order status polling backoff works
- [ ] Order status page reload works
- [ ] Order link fragment stripping works
- [ ] Order contact phone format is validated
- [ ] Order description print wrap works
- [ ] Order API unsupported method is rejected
- [ ] Offline order recovery works
- [ ] Marketplace duplicate order ID display is correct
- [ ] Marketplace mobile card actions work
- [ ] Marketplace sort date tie is handled
- [ ] Marketplace token filter empty state is handled
- [ ] Market sort after refresh works
- [ ] Market card token label is correct

## Participants

- [ ] Participant address copy works
- [ ] Participant role badge contrast is sufficient
- [ ] Participant role is correctly identified

## Receipts

- [ ] Receipt chain label is correct
- [ ] Receipt dispute outcome is displayed
- [ ] Receipt empty field is handled
- [ ] Receipt escrow ID is correct
- [ ] Receipt link works
- [ ] Receipt print layout is correct
- [ ] Receipt refund recipient is correct
- [ ] Receipt release recipient is correct
- [ ] Receipt share link works
- [ ] Receipt amount decimal padding is correct
- [ ] Receipt hard refresh works

## Refunds

- [ ] Refund account switch is handled
- [ ] Refund after dispute lock is enforced
- [ ] Refund button is disabled when appropriate
- [ ] Refund cancel recovery works
- [ ] Refund copy is clear
- [ ] Refund recipient copy is correct
- [ ] Refund refresh status works
- [ ] Refund release button order is correct
- [ ] Refund window boundary is enforced
- [ ] Refund window display is accurate

## Releases

- [ ] Release account switch is handled
- [ ] Release after refund lock is enforced
- [ ] Release button is disabled when appropriate
- [ ] Release contract bytecode is verified
- [ ] Release copy is clear
- [ ] Release day is correct
- [ ] Release deadline display is accurate
- [ ] Release env token pair is correct
- [ ] Release note contact is included
- [ ] Release recipient copy is correct
- [ ] Release refund mutual exclusion is enforced
- [ ] Release rollback address is correct
- [ ] Release window boundary is enforced

## Rollback

- [ ] Previous escrow contract address is recorded in release notes
- [ ] Environment variable changes are documented
- [ ] Rollback notes exclude private keys or seed phrases
- [ ] Last known good escrow contract address is noted
- [ ] Fallback address or Vercel variable changes are identified

## Seller Actions

- [ ] Seller address checksum is correct
- [ ] Seller contact link is properly formatted
- [ ] Seller contact is properly redacted
- [ ] Seller refund denial copy is clear
- [ ] Seller refund visibility is correct
- [ ] Seller release confirmation dialog is clear
- [ ] Seller release role is verified
- [ ] Seller wallet denial shows appropriate messaging
- [ ] Seller contact URL is safe

## Share & Links

- [ ] Share link participant is correct
- [ ] Share link includes correct participant info

## Support

- [ ] Support evidence package is complete
- [ ] Support evidence redaction is applied
- [ ] Support handoff is smooth
- [ ] Support link visibility is maintained
- [ ] Support order lookup works

## Terms

- [ ] Terms link is present and correct

## Transactions

- [ ] Transaction confirmation is displayed
- [ ] Transaction hash copy works
- [ ] Transaction retry works
- [ ] Transaction revert copy is helpful
- [ ] Low gas resolution is handled
- [ ] Pending tx link is correct

## TVL & Volume

- [ ] TVL and volume refresh works
- [ ] TVL overflow is handled
- [ ] Volume reset is handled

## Wallet

- [ ] Wallet chain change mid-dispute is handled
- [ ] Wallet reconnect works
- [ ] Wallet role cache clear works
- [ ] Window focus escrow refresh works
- [ ] Wrong network banner is displayed
- [ ] Native gas warning is detected
- [ ] Browser refresh dispute state is preserved
- [ ] Browser back order review works
- [ ] Mainnet contract code is verified
- [ ] Explorer link checksum is correct
- [ ] Read-only mode copy is clear