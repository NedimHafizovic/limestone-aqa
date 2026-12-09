# Limestone Digital: QA Automation test task

Playwright + TypeScript suite for [saucedemo](https://www.saucedemo.com/) (UI) and
[JSONPlaceholder](https://jsonplaceholder.typicode.com/) (API), plus a Postman collection (`/postman`) and SQL
queries (`/sql/queries.sql`).

```
config/          env.ts (typed env, fails fast), users.ts (accounts + storageState paths), constants.ts (tax rate)
src/pages/       LoginPage, InventoryPage, CartPage, CheckoutInfoPage, CheckoutOverviewPage
src/api/         ApiClient base, UsersClient, PostsClient, typed models
src/schemas/     user.schema.json + Ajv validation
src/fixtures/    test.extend: page objects, API clients, toMatchSchema matcher
src/utils/       money.ts (prices as integer cents)
tests/setup/     auth.setup.ts: one UI login per user, saved as .auth/<user>.json
tests/ui/        checkout.spec.ts
tests/api/       users.spec.ts, posts.spec.ts
postman/         collection (v2.1) + environment
sql/             queries.sql
```

## 1. Install and run

Requires Node.js LTS (20 or newer) and npm.

```bash
npm ci
npx playwright install chromium        # on a fresh Linux/CI machine: npx playwright install --with-deps chromium
cp .env.example .env                   # public demo URLs and credentials; shell/CI variables override it

npx playwright test                    # full suite: setup -> ui, and api
npx playwright test --project=api      # one project (setup | ui | api)
npx playwright test tests/api/users.spec.ts -g "user contract"         # a single test
npx playwright test tests/ui/checkout.spec.ts -g "standard_user"       # a single UI test (setup runs first automatically)

npm run postman                        # Postman collection via newman
npm run typecheck                      # tsc --noEmit (strict)
```

Expected result: everything passes, and `checkout as problem_user` is reported as an **expected failure**
(✘ in the list output, counted under "passed").

## 2. Open the report

```bash
npx playwright show-report
```

The problem_user test is listed with its `known-defect` annotation and the assertion that failed.
Traces are recorded on the first retry (CI only); screenshots are attached on failure.

## 3. Design decisions

- **Layers: config → page objects / API clients → fixtures → tests.** Only `config/` reads the environment.
  Page objects own every locator, and API clients own every URL and return typed responses. Fixtures wire them
  in, so a test reads as a scenario, and a changed selector or endpoint is fixed in one place.
- **Auth once per user.** The `setup` project logs in through the UI for `standard_user` and `problem_user` and
  saves the storage state. UI tests choose a user with `test.use({ storageState })` and open `/inventory.html`
  directly. saucedemo keeps the session in a cookie and the cart in localStorage, so every test starts with an
  empty cart and the tests run in parallel.
- **problem_user is `test.fail()` plus a `known-defect` annotation**, using the same test body as standard_user
  (one parametrised loop). It still runs and shows in the report as an expected failure with its reason. If the
  bug is fixed, Playwright reports "Expected to fail, but passed", so the marker can't go stale silently.
  `test.skip`/`fixme` would hide the defect and never tell us when it was fixed. To make it fail for the right
  reason, the form step checks the typed values with a 2 s timeout. The failure reads *First Name: expected
  "Ada", received "Lovelace"*, not a locator timeout.
- **Non-persisting POST.** Against a fake we can only verify the write contract: **201**, the payload echoed
  back, and a numeric `id`. The follow-up GET asserts **404** explicitly, with an annotation explaining it is a
  property of the fake. If JSONPlaceholder ever starts persisting, the test fails and forces a rethink. Against a
  real backend, the read-back would assert that GET returns the created post. A passing read-back is not faked.
- **Money in integer cents**, so item total, tax and total compare exactly. The test computes all three from the
  prices it read, and the expected total includes tax.
- **Skipped on purpose:** of the optional items, only the CI workflow (`.github/workflows/tests.yml`, which
  uploads the HTML report). Login data sets, a pre-filled cart, tags and a data factory would add volume rather
  than signal to a four-test suite. They are the first steps below. Chromium only.
- **At 500 tests and 5 engineers:** `@smoke`/`@regression` tags selected per pipeline with `--grep`; CI sharding
  (`--shard` plus merged blob reports); a test-data factory instead of inline literals; per-domain fixture
  modules combined with `mergeTests`; an ESLint rule banning `page.locator`/`getBy*`/`request.*` in `tests/`;
  CODEOWNERS per domain folder; API models generated from OpenAPI where a spec exists; state seeded through the
  API or storage instead of the UI; and failure triage from traces and the report artifact.

## 4. Assumptions

- **Tax rate is 8%** (`SAUCE_TAX_RATE` in `config/constants.ts`), as observed on saucedemo. Tax is rounded to
  the nearest cent. At 8% a half-cent tie cannot occur, so the rounding mode makes no difference.
- **Checkout items** are "Sauce Labs Backpack" and "Sauce Labs Bike Light", the first two products in the
  default sort. Their prices are read from the page, never hardcoded.
- **Postman picks the first user** from `GET /users`, a deterministic choice, so runs are reproducible.
- **`999999` is a non-existent post id** (JSONPlaceholder has posts 1–100). It is a collection variable.
- **The user contract allows extra fields.** The schema requires, types and non-empty-checks what a consumer
  relies on. It does not pin the full response.
- **Chromium only**, as cross-browser coverage adds no value for these scenarios.
- **Credentials:** the demo usernames and password are published on the saucedemo login page, so they sit in
  `.env.example`, which is committed. `.env` itself is gitignored, and nothing is hardcoded in code or
  `playwright.config.ts`. Real secrets would come from CI secrets.
- **SQL** targets the W3Schools Try-It editor's SQLite/WebSQL engine. The read-only MS Access fallback used in
  non-WebSQL browsers does not support `COUNT(DISTINCT …)`.

## 5. Unfinished and how I would finish it

- **Only the first problem_user defect is visible.** The test stops at the checkout form. problem_user also has
  "Add to cart" buttons that do nothing for some products. One focused test per defect, each with its own
  annotation, would make every one visible.
- **No lint guard yet** for the "no raw selectors in tests" rule. It is enforced only by convention. Next step:
  ESLint with `no-restricted-syntax` on `tests/**`.
- **Only one API contract** (`/users/{id}`). The post schema exists only in the Postman collection. Next step:
  move it to `src/schemas/` and reuse it in a `/posts` contract test.
