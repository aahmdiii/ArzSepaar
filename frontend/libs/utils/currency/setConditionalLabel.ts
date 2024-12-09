import { getFormattedCurrencyLabel , getConvertibleCurrencies, getNonFiatCurrencies} from '..';


export const setFormattedCurrencyLabel = (
  currencies: any[],
  valueKey?: string | undefined
) => {
  return currencies.map((item) => ({
    ...item,
    label: getFormattedCurrencyLabel(item),
    ...(valueKey === "" 
      ? { value: item }
      : valueKey 
      ? { value: item[valueKey] }
      : {}
    ),
  }));
};



export const getFormattedNonFiatCurrencies = (
  currencies: any[],
  valueKey?: string | undefined
) => {
  const nonFiatCurrencies = getNonFiatCurrencies(currencies);
  return setFormattedCurrencyLabel(nonFiatCurrencies, valueKey);
};

export const getFormattedConvertibleCurrencies = (
  currencies: any[],
  valueKey?: string | undefined
) => {
  const convertibleCurrencies = getConvertibleCurrencies(currencies);
  return setFormattedCurrencyLabel(convertibleCurrencies, valueKey);
};
