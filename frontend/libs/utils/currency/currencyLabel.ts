import { changeCoinCode } from '../../helper/ChangeCoinCodeFormat';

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
    return getFormattedCurrencyLabel({
      coin_code: item.destination_coin_code,
      coin_is_native: item.destination_coin_is_native,
      network_token_standard: item.destination_network_token_standard,
    });
};