import type { Locator, Page } from '@playwright/test';
import { parseCents } from '../utils/money';

export class InventoryPage {
  readonly title: Locator;
  readonly cartBadge: Locator;
  private readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  async goto(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  /** Price shown on the product card, in cents. */
  async priceOf(itemName: string): Promise<number> {
    const text = await this.item(itemName).getByTestId('inventory-item-price').innerText();
    return parseCents(text);
  }

  async addToCart(itemName: string): Promise<void> {
    await this.item(itemName).getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  private item(itemName: string): Locator {
    return this.page
      .getByTestId('inventory-item')
      .filter({ has: this.page.getByText(itemName, { exact: true }) });
  }
}
