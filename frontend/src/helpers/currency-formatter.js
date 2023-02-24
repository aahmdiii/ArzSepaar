const CurrencyFormatter = (amount, locale) => {
    const dollarUSLocale = Intl.NumberFormat(locale)
    return dollarUSLocale.format(amount)
}

export default CurrencyFormatter