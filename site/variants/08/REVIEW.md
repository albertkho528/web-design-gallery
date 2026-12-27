# 08 · Harbor Demo

Spend a limited reserve against specific bills while moving two invoice dates. The daily balances expose timing exceptions even when the week ends positive. 02 reprices a single lender settlement. 16’s linear story cannot express this schedule.

## Original gallery slots

1. [Harbor](index.html)
2. [Books](borrower.html)
3. [Receipts](lesson.html)
4. [Reserves](run-scenario.html)
5. [Exceptions](settlement.html)

## Reproducible exercise

Move the two receipts to Monday and Tuesday. Reject $4,200 in reserve releases. Release $2,000 and $1,000 to cover the week, then remove the last release to expose a $1,000 shortage.

Use site links for the calculation or draft. The current address contains only constrained demo values after #!. An unmodified gallery selector opens a route with its starting values. “Open with choices” carries this page’s current state into a separate tab. Reset rewrites this entry only. Browser history and previously saved copies remain. Numeric worksheet addresses and #classic access the earlier exercise.

## Design reference

WAI table guidance informed named dates and repeated row labels. The mobile board keeps each day’s income, bill, reserve and balance together.

- https://pudding.cool/
- https://www.w3.org/WAI/tutorials/forms/multi-page/
- https://design-system.service.gov.uk/patterns/check-answers/
- https://www.w3.org/WAI/tutorials/tables/
- https://developer.mozilla.org/en-US/docs/Web/API/History/replaceState


## Visual comparison

Desktop candidates — 06, 11, 197, 184

Interior candidates — 07, 31, 139, 251

Two dated receipts affect five simultaneous balances. 07 offers discrete evidence commands, while 31 is a line-item summary and 139 compares setups.

## Verification

All five views passed Chromium at 320, 390, 768 and 1440 CSS px. The core flow was exercised with keyboard activation, invalid inputs, a retry, changed input, Back, reload, Forward, reset and downloaded output. Tests denied browser storage at 320 and 390, emulated reduced motion and allowed only local fixture GETs.
