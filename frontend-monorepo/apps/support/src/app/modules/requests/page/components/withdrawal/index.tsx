import {useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import TableSection from './components/TableSection';
import {IListWithdrawal} from '../../../core/model';
import {requestApi} from '../../../core/service';
import {useMutation} from '@tanstack/react-query';

const Withdrawal = () => {
  const [withdrawalData, setWithdrawalData] = useState<IListWithdrawal[] | undefined>();
  const {
    mutate: getWithdrawal,
    data,
  } = useMutation(requestApi.useWithdrawalApi);
  useEffect(() => {
    getWithdrawal({});
  }, [])
  useEffect(() => {
    setWithdrawalData(data?.data?.results);
  }, [data]);
  return (
    <Box>
      <FilterSection/>
      <TableSection listWithdrawal={withdrawalData}/>
    </Box>
  );
}

export default Withdrawal;
