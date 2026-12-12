# KasKu implementation notes — Guest Mode + Migration + Activity History

## Implemented in this source update

- Added `Continue as Guest` entry point.
- Guest workspace supports transactions, budgets, savings goals, products, stock adjustments, POS sales, store settings, recaps, and activity history using local storage only.
- Guest workspace is cleared at frontend cold-start; SPA navigation and temporary app backgrounding do not intentionally clear it.
- Added `Create Account` from Guest mode and `POST /api/auth/register-with-migration`.
- Migration transfers transactions, products, sales and sale items, store settings, daily recaps, budgets, savings goals, and activity logs.
- Migration runs in a database transaction. The frontend clears local Guest data only after a successful response.
- Added `migration_receipts` with a unique Guest session ID to make retries idempotent. A retry requires the same email and password.
- Added `activity_logs` and an Activity page.
- Added transaction editing and backend before/after audit records for transaction create, update, and delete.
- Guest users can access UMKM features locally. Existing registered-account VIP guard behavior remains unchanged.

## Database update

Run the updated `database/supabase.sql` in Supabase SQL Editor, or run Prisma schema synchronization from `backend`:

```bash
npx prisma db push
npx prisma generate
```

The new Prisma models are `ActivityLog` and `MigrationReceipt`.

## Validation performed

- Frontend JavaScript syntax check: passed (`node --check`).
- Backend TypeScript transpile/syntax check: passed.
- Full frontend/backend dependency build and database integration test: not run in this environment because dependencies/database credentials are not available here.

## Important test cases before release

1. Guest can create transaction, budget, savings goal, product, stock update, and sale.
2. Guest can navigate between all modules without network access.
3. Guest data is cleared after a full app cold-start.
4. Guest registration migrates all data and retains product-to-sale-item relations.
5. Failed migration leaves Guest data on the device.
6. Retrying a successful migration with the same session/email/password returns the same account instead of duplicating data.
7. Existing registered users still need VIP for backend UMKM endpoints.
