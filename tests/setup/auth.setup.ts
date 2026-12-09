import { sauceUsers } from '../../config/users';
import { expect, test as setup } from '../../src/fixtures';

// Log in through the UI once per user and save the session. UI tests start from that state.
for (const user of Object.values(sauceUsers)) {
  setup(`authenticate as ${user.username}`, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(user.username, user.password);
    await expect(inventoryPage.title).toHaveText('Products');
    await page.context().storageState({ path: user.storageState });
  });
}
