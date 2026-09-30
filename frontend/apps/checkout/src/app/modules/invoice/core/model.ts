// Types for the GET invoices/:id/ contract, scoped to the invoice module.
// The shared IInvoice in @checkout/core/models is kept untouched (it is used by
// other modules); this file types exactly what the redesigned page consumes.

/** One flat entry of `shop_currencies` — a coin+network variant the shop accepts. */
export interface InvoiceShopCurrency {
  currency_id: string;
  /** Currency name, e.g. "USDTBEP20" — this exact value is POSTed to create a payment. */
  name: string;
  /** Grouping key, e.g. "USDT". */
  coin_code: string;
  /** Human coin name, e.g. "Tether". */
  coin_name: string;
  network_name: string | null;
  network_token_standard: string | null;
  coin_is_native: boolean;
  fiat: boolean;
  active: boolean;
  /** Backend sends the strings 'True' / 'False' (not booleans). */
  currency_popular: string;
  /** Backend sends the strings 'True' / 'False' (not booleans). */
  currency_stable: string;
}

export interface InvoiceInfo {
  id: string;
  /** Decimal string — amount in the invoice currency. */
  amount: string | number;
  /** Decimal string — USD equivalent. */
  amount_value: string | number;
  /** Invoice currency name. */
  currency: string;
  shop_name: string;
  shop_active: boolean;
  shop_currencies: InvoiceShopCurrency[];
  order_id?: string | null;
  order_description?: string | null;
  /** Set once a payment was already created for this invoice → redirect to it. */
  payment_created_at?: string | null;
  payment_id?: string | null;
  coin_code?: string | null;
  coin_name?: string | null;
  network_name?: string | null;
  network_token_standard?: string | null;
  coin_is_native?: boolean;
}
