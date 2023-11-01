import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../../core/components/FilterSection';
import TableSection from '../../core/components/TableSection';
import Box from '@mui/material/Box';
import {transactionApi} from '../../core/service';
import {useMutation} from '@tanstack/react-query';
import React, {useEffect, useState} from 'react';
import {IListTransaction} from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';

const Transactions = () => {
  const [transactionData, setTransactionData] = useState<IListTransaction[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const {
    mutate: getTransactions,
    data,
    isLoading: loading,
  } = useMutation(transactionApi.useTransactionApi);
  useEffect(() => {
    getTransactions(
      {},
      {
        onSuccess: ({data}) => {
          setTransactionData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
          }
        },
      }
    );
  }, []);
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getTransactions({
      limit: limit,
      offset: offset,
    },
    {
      onSuccess: ({data}) => {
        setTransactionData(data?.results);
      },
    });
    setPage(newPage);
  };
  return (
    <Box>
      <ZionBaseCard title="Transactions">
        <FilterSection/>
        <TableSection list={transactionData}/>
      </ZionBaseCard>
      {data?.data.count > 0 && !loading && (
        <Stack padding="10px">
          <Pagination
            count={pageCount}
            page={page}
            shape="rounded"
            onChange={handleChangePage}
            size="small"
          />
        </Stack>
      )}
    </Box>
  );
}

export default Transactions;
