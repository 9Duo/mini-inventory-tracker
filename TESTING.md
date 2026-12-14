# Test results and manual acceptance checklist

Automated tests: 6 passed (Node.js 22; mocked HTTP API). JavaScript syntax checks passed. A live API read was attempted from the development environment but the endpoint could not be reached. Live connectivity and browser acceptance checks remain unverified.

Run against the deployed app using a temporary item (e.g. `UAT Test Laptop`). Do not delete original sample items. Mark results after testing; these are not claimed as passed yet.

| Test | Action | Expected | Result |
|---|---|---|---|
| 01 | Open app with network access | Sample items load | Pending |
| 02 | Add a temporary item with valid fields | New item is displayed | Pending |
| 03 | Leave name or category empty | Submission blocked | Pending |
| 04 | Enter -1 or 1.5 quantity | Submission blocked | Pending |
| 05 | Enter zero quantity and Out of Stock | Valid item saves | Pending |
| 06 | Search by partial name, changing case | Matching items shown | Pending |
| 07 | Choose each status filter | Only matching status shown | Pending |
| 08 | Combine search and status | Both conditions applied | Pending |
| 09 | Edit temporary item and change quantity | Updated data displayed | Pending |
| 10 | Reload the page | Updated item remains | Pending |
| 11 | Cancel delete confirmation | Item remains | Pending |
| 12 | Confirm deletion of temporary item | Item removed and stays removed after reload | Pending |
| 13 | Search an unmatched name | Empty results message shown | Pending |
| 14 | Disable network and refresh | Friendly error; retry after reconnect | Pending |
| 15 | Open on a phone | Forms usable; table can scroll | Pending |

Optional SQL checks in a new query (no permanent changes):

```sql
BEGIN;
SET LOCAL ROLE anon;
SELECT id, name FROM public.inventory_items ORDER BY id;
ROLLBACK;
```

This verifies SQL access for the anonymous role, not the actual HTTP endpoint.
