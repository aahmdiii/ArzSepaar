import moment from 'moment';

export default function DateFormatToLocalString(date) {
  const momentObj = moment.utc(date);
  return momentObj.format('YYYY-MM-DD HH:mm');
}
