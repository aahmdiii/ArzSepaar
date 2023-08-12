import { useTranslation } from 'react-i18next';

export default function Error(errorData) {
  const { t } = useTranslation();
  if (errorData.errorData.detail) {
    return `${t(`message.${errorData.errorData.detail}`)}`;
  }
  const errorMessages = Object.keys(errorData.errorData).map((key) => {
    const error = `${key.charAt(0).toUpperCase() + key.slice(1)}_${errorData.errorData[key][0]}`;
    return `${t(`message.${error}`)}`;
  });
  return errorMessages.join(', ');
}
