const Separator = (number: any) => {
  if (isNaN(number)) {
    return number;
  }
  const [integerPart, fractionalPart] = number.toString().split('.');
  const formattedIntegerPart = parseFloat(integerPart).toLocaleString();
  return fractionalPart ? `${formattedIntegerPart}.${fractionalPart}` : formattedIntegerPart;
};

export default Separator;
