export default function CurrencyFormatter(amount, locale, min, max) {
  const dollarUSLocale = Intl
    .NumberFormat(locale, { minimumFractionDigits: min || 0, maximumFractionDigits: max || 0 });
  return dollarUSLocale.format(amount);
}
