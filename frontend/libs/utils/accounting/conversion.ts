import { IConversionData } from '../../../apps/merchant/src/app/modules/wallet/core/model';

/**
 * Calculates the total fee in USD based on the cryptocurrency's price and fee attributes in the conversion data object,
 * including a commission fee of 0.5% on the transaction amount.
 * @param {IConversionData} conversionData - The conversion data containing currency and destination currency information.
 * @returns {number} - The calculated total fee in USD.
 */
export const calculateTotalFeeInUSD = (
  conversionData: IConversionData
): number => {
  const sourceFee = conversionData.currency.fee * conversionData.currency.price;
  const destinationFee =
    Number(conversionData.destination_currency.fee) *
    Number(conversionData.destination_currency.price);
  const commissionFee =
    conversionData.currency.price * conversionData.amount * 0.005;
  return sourceFee + destinationFee + commissionFee;
};

/**
 * Calculates the equivalent fee in the destination currency based on the total fee in USD.
 * @param {IConversionData} conversionData - The conversion data containing currency and destination currency information.
 * @returns {number} - The calculated fee in the destination currency.
 */
export const calculateFeeInDestinationCurrency = (
  conversionData: IConversionData
): number => {
  return (
    calculateTotalFeeInUSD(conversionData) /
    Number(conversionData.destination_currency.price)
  );
};

/**
 * Calculates the amount received in the destination currency after deducting the conversion fee,
 * and the equivalent amount in USD.
 * @param {IConversionData} conversionData - The conversion data containing transaction details.
 * @returns {{receivedAmount: number, receivedAmountUSD: number}} - An object with the received amount in destination currency and its equivalent in USD.
 */
export const calculatedReceivedAmount = (
  conversionData: IConversionData
): { receivedAmount: number; receivedAmountUSD: number } => {
  const convertedAmount =
    conversionData.amount *
    (conversionData.currency.price /
      Number(conversionData.destination_currency.price));
  const fee = calculateFeeInDestinationCurrency(conversionData);
  const receivedAmount = convertedAmount - fee;
  const receivedAmountUSD =
    receivedAmount * Number(conversionData.destination_currency.price);

  return { receivedAmount, receivedAmountUSD };
};
