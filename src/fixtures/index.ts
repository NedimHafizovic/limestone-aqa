import { test as base, expect as baseExpect } from '@playwright/test';
import type { AnySchema } from 'ajv';
import { PostsClient } from '../api/PostsClient';
import { UsersClient } from '../api/UsersClient';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { validateAgainst } from '../schemas';

interface Pages {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
}

interface ApiClients {
  usersClient: UsersClient;
  postsClient: PostsClient;
}

// Fixtures are lazy: an API test never asks for `page`, so no browser is started for it.
export const test = base.extend<Pages & ApiClients>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),

  usersClient: async ({ request }, use) => use(new UsersClient(request)),
  postsClient: async ({ request }, use) => use(new PostsClient(request)),
});

export const expect = baseExpect.extend({
  /** Validates the whole value against a JSON schema and lists every violation on failure. */
  toMatchSchema(received: unknown, schema: AnySchema) {
    const { valid, errors } = validateAgainst(schema, received);
    return {
      pass: valid,
      name: 'toMatchSchema',
      message: () =>
        valid ? 'Expected body NOT to match the schema, but it did' : `Body does not match the schema:\n${errors}`,
    };
  },
});
