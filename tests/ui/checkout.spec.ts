import { SAUCE_TAX_RATE } from '../../config/constants';
import { type SauceUser, sauceUsers } from '../../config/users';
import { expect, test } from '../../src/fixtures';
import type { CustomerInfo } from '../../src/pages/CheckoutInfoPage';
import { applyRate, sumCents } from '../../src/utils/money';

const ITEMS = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];
const CUSTOMER: CustomerInfo = { firstName: 'Ada', lastName: 'Lovelace', postalCode: '10115' };

interface CheckoutCase {
  user: SauceUser;
  /** A known, reported defect. The test still runs and is expected to fail until the defect is fixed. */
  knownDefect?: string;
}

const cases: CheckoutCase[] = [
  { user: sauceUsers.standard },
  {
    user: sauceUsers.problem,
    knownDefect:
      'Checkout step one: typing into Last Name overwrites First Name and leaves Last Name empty, ' +
      'so Continue shows "Error: Last Name is required" and the overview is never reached.',
  },
];

for (const { user, knownDefect } of cases) {
  test.describe(`checkout as ${user.username}`, () => {
    test.use({ storageState: user.storageState });

    test(
      'overview item total, tax and total match the prices of the items in the cart',
      { annotation: knownDefect ? { type: 'known-defect', description: knownDefect } : [] },
      async ({ inventoryPage, cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
        test.fail(knownDefect !== undefined, 'Expected to fail: see the known-defect annotation');

        const prices = await test.step('add two items to the cart and read their prices', async () => {
          await inventoryPage.goto();
          await expect(inventoryPage.title, 'logged in via storageState').toHaveText('Products');
          const itemPrices: number[] = [];
          for (const item of ITEMS) {
            itemPrices.push(await inventoryPage.priceOf(item));
            await inventoryPage.addToCart(item);
          }
          await expect(inventoryPage.cartBadge).toHaveText(String(ITEMS.length));
          return itemPrices;
        });

        await test.step('cart lists the added items', async () => {
          await inventoryPage.openCart();
          await expect(cartPage.itemNames).toHaveText(ITEMS);
          await cartPage.checkout();
        });

        await test.step('enter customer information', async () => {
          await checkoutInfoPage.fill(CUSTOMER);
          // Input values settle as soon as typing ends, so a short timeout makes a dropped value fail fast.
          const formExpect = expect.configure({ timeout: 2_000 });
          await formExpect(checkoutInfoPage.firstName, 'First Name keeps what was typed').toHaveValue(CUSTOMER.firstName);
          await formExpect(checkoutInfoPage.lastName, 'Last Name keeps what was typed').toHaveValue(CUSTOMER.lastName);
          await formExpect(checkoutInfoPage.postalCode, 'Postal Code keeps what was typed').toHaveValue(CUSTOMER.postalCode);
          await checkoutInfoPage.continue();
        });

        await test.step('overview totals are computed from the item prices', async () => {
          await expect(checkoutOverviewPage.title).toHaveText('Checkout: Overview');

          // All amounts in cents.
          const expectedItemTotal = sumCents(prices);
          const expectedTax = applyRate(expectedItemTotal, SAUCE_TAX_RATE);
          const expectedTotal = expectedItemTotal + expectedTax; // the total includes tax

          expect(await checkoutOverviewPage.readTotals()).toEqual({
            itemTotal: expectedItemTotal,
            tax: expectedTax,
            total: expectedTotal,
          });
        });
      },
    );
  });
}
