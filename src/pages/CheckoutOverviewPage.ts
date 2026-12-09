import type { Locator, Page } from '@playwright/test';
import { parseCents } from '../utils/money';

/** Amounts in cents. */
export interface OrderTotals {
  itemTotal: number;
  tax: number;
  total: number;
}

export class CheckoutOverviewPage {
  readonly title: Locator;
  readonly itemTotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.itemTotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
  }

  /** Reads the price summary ("Item total: $x", "Tax: $y", "Total: $z") as cents. */
  async readTotals(): Promise<OrderTotals> {
    return {
      itemTotal: parseCents(await this.itemTotalLabel.innerText()),
      tax: parseCents(await this.taxLabel.innerText()),
      total: parseCents(await this.totalLabel.innerText()),
    };
  }
}
