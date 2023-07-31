export default function Error(errorData) {
  if (errorData.errorData.detail) {
    return errorData.errorData.detail;
  }
  const errorMessages = Object.keys(errorData.errorData).map((key) => `${key.charAt(0).toUpperCase() + key.slice(1)}:${errorData.errorData[key][0]}`);
  return errorMessages.join(', ');
}
