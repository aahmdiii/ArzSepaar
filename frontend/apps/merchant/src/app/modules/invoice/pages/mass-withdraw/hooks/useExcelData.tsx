import moment from 'moment';

const formatExcelData = (results: any) => {
  return results.flatMap((item: any) => {
    return item.withdrawals.map((withdrawal: any) => {
      const { withdrawals, ...rest } = item;
      return {
        ...rest,
        ...withdrawal,
        created_at: moment(item.created_at).utc().format('DD MMM YYYY, hh:mm a'),
        modified_at: moment(item.modified_at).utc().format('DD MMM YYYY, hh:mm a'),
        withdrawal_created_at: moment(withdrawal.created_at).utc().format('DD MMM YYYY, hh:mm a'),
        withdrawal_modified_at: moment(withdrawal.modified_at).utc().format('DD MMM YYYY, hh:mm a')
      };
    });
  });
};

export default formatExcelData;
