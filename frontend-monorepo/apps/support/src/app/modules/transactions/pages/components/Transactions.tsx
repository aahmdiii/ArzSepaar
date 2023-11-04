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
import {IFilterSession} from '../../core/model';

const Transactions = () => {
  const [transactionData, setTransactionData] = useState<IListTransaction[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    transaction_hash: '',
    type: '',
  });
  const [totalCount, setTotalCount] = useState(0);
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
            setTotalCount(data.count);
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
        setTotalCount(data.count);
      },
    });
    setPage(newPage);
  };

  const transactionsFilter = (
    {
      limit,
      offset,
      transactionHash,
      type,
    }: IFilterSession
  ) => {
    getTransactions(
      {
        limit,
        offset,
        transaction_hash: transactionHash,
        type: type,
      }, {
        onSuccess: ({data}) => {
          setTransactionData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        }
      }
    );
  }

  const filterApply = (
    transactionHash: string,
    type: string,
  ) => {
    transactionsFilter(
      {
        limit: 10,
        offset: 0,
        transactionHash,
        type,
      }
    );
  };
  const updateFilter = (value: {
    transaction_hash: string,
    type: string
  }) => {
    setInputValues({
      transaction_hash: value.transaction_hash,
      type: value.type,
    });
  };

  const closeFilter = () => {
    setInputValues({
      transaction_hash: '',
      type: '',
    })
    filterApply('', '');
  };
  return (
    <Box>
      <ZionBaseCard title="Transactions">
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() => filterApply(
            inputValues.transaction_hash,
            inputValues.type,
          )}
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
        />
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
