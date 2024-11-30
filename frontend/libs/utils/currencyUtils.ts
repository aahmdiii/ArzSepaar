import { changeCoinCode } from '../helper/ChangeCoinCodeFormat';

export const getFormattedCurrencyLabel = (item: any): string => {
  return (
    changeCoinCode(item.coin_code) +
    `${
      !item.coin_is_native && item.network_token_standard
        ? ` (${item.network_token_standard})`
        : ''
    }`
  );
};
export const getDestinationFormattedCurrencyLabel = (item: any): string => {
  return (
    changeCoinCode(item.destination_coin_code) +
    `${
      !item.destination_coin_is_native &&
      item.destination_network_token_standard
        ? ` (${item.destination_network_token_standard})`
        : ''
    }`
  );
};

export const getNonFiatCurrencies = (currencies: any[]): any[] => {
  return currencies.filter((item) => !item.fiat);
};
export const getConvertibleCurrencies = (currencies: any[]): any[] => {
  return currencies.filter((item) => item.convertable);
};

export const getFormattedNonFiatCurrencies = (currencies: any[]) => {
  const nonFiatCurrencies = getNonFiatCurrencies(currencies);
  return nonFiatCurrencies.map((item) => ({
    ...item,
    label: getFormattedCurrencyLabel(item),
  }));
};
export const getFormattedConvertibleCurrencies = (currencies: any[]) => {
  const convertibleCurrencies = getConvertibleCurrencies(currencies);
  return convertibleCurrencies.map((item) => ({
    ...item,
    label: getFormattedCurrencyLabel(item),
    value : item
  }));
};

