export default function DateFormatToLocalString(date) {
  const dateFormat = new Date(date);

  const formattedDate = dateFormat.toISOString();
  return formattedDate.replaceAll('/', '-');
}
