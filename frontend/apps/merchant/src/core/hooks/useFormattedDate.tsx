import moment from 'moment-timezone';
import { useShopContext } from '@merchant/core/context/ShopProvider';

const useFormattedDate = (date:string, formatted: string) => {
  const { profile } = useShopContext()
  return moment(date).tz(profile.timezone).format(formatted);
};

export default useFormattedDate;
