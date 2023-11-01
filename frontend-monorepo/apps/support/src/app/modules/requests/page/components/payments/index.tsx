import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import {useMutation} from '@tanstack/react-query';
import {requestApi} from '../../../core/service';
import {useEffect, useState} from 'react';
import {IListPayment} from '../../../core/model';
import TableSection from './components/TabelSection';

const Payments = () => {
  const [paymentsData, setPaymentsData] = useState<IListPayment[] | undefined>();

  const {
    mutate: getPayments,
  } = useMutation(requestApi.usePayment);
  useEffect(() => {
    getPayments(
      {limit: 10, offset: 0},
      {
        onSuccess: ({data}) => {
          setPaymentsData(data?.results);
        },
      }
    );
  }, []);
  return (
    <Box>
      <FilterSection/>
      <TableSection listPayment={paymentsData}/>
    </Box>
  );
}

export default Payments;
