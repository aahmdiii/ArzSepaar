export const getNonFiatCurrencies = (currencies: any[]): any[] => {
    return currencies.filter((item) => !item.fiat);
  };
  
  export const getConvertibleCurrencies = (currencies: any[]): any[] => {
    return currencies.filter((item) => item.convertable);
  };
  