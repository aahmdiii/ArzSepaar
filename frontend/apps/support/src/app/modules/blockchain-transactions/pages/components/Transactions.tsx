import { ZionBaseCard } from '@new-zion/theme-ui';
import FilterSection from '../../core/components/FilterSection';
import TableSection from '../../core/components/TableSection';
import Box from '@mui/material/Box';
import { transactionApi } from '../../core/service';
import { useMutation } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { IListTransaction } from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import { IFilterSession } from '../../core/model';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const Transactions = () => {
  const [transactionData, setTransactionData] = useState<
    IListTransaction[] | undefined
  >();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [inputValues, setInputValues] = useState({
    transaction_hash: '',
    type: '',
    transaction_request__preliminary_transaction__shop: shop,
    created_at__gt: '',
    created_at__lt: '',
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
        onSuccess: ({ data }) => {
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
    getTransactions(
      {
        limit: limit,
        offset: offset,
        transaction_hash: inputValues.transaction_hash,
        type: inputValues.type,
        transaction_request__preliminary_transaction__shop:
          inputValues.transaction_request__preliminary_transaction__shop,
        created_at__lt: inputValues.created_at__lt,
        created_at__gt: inputValues.created_at__gt,
      },
      {
        onSuccess: ({ data }) => {
          setTransactionData(data?.results);
          setTotalCount(data.count);
        },
      }
    );
    setPage(newPage);
  };

  const transactionsFilter = ({
    limit,
    offset,
    transactionHash,
    type,
    shop,
    createdAtLt,
    createdAtGt,
  }: IFilterSession) => {
    getTransactions(
      {
        limit,
        offset,
        transaction_hash: transactionHash,
        type,
        transaction_request__preliminary_transaction__shop: shop,
        created_at__lt: createdAtLt,
        created_at__gt: createdAtGt,
      },
      {
        onSuccess: ({ data }) => {
          setTransactionData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (
    transactionHash: string,
    type: string,
    shop: string | null,
    createdAtLt: string,
    createdAtGt: string
  ) => {
    transactionsFilter({
      limit: 10,
      offset: 0,
      transactionHash,
      type,
      shop,
      createdAtLt,
      createdAtGt,
    });
  };

  useEffect(() => {
    filterApply('', '', shop, '', '');
  }, [shop]);
  const updateFilter = (value: {
    transaction_hash: string;
    type: string;
    transaction_request__preliminary_transaction__shop: string | null;
    created_at__lt: string;
    created_at__gt: string;
  }) => {
    setInputValues({
      transaction_hash: value.transaction_hash,
      type: value.type,
      transaction_request__preliminary_transaction__shop:
        value.transaction_request__preliminary_transaction__shop,
      created_at__lt: value.created_at__lt,
      created_at__gt: value.created_at__gt,
    });
  };
  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      transaction_hash: '',
      type: '',
      transaction_request__preliminary_transaction__shop: '',
      created_at__lt: '',
      created_at__gt: '',
    });
    filterApply('', '', '', '', '');
  };
  return (
    <Box>
      <ZionBaseCard title="Blockchain transactions">
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.transaction_hash,
              inputValues.type,
              inputValues.transaction_request__preliminary_transaction__shop,
              inputValues.created_at__lt,
              inputValues.created_at__gt
            )
          }
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
          setDatePickerState={setDatePickerState}
          datePickerState={datePickerState}
        />
        <TableSection list={transactionData} />
        {data?.data.count === 0 && !loading && (
          <Box textAlign="left" padding="0 0 20px 20px">
            <Typography
              variant="xMedium"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
            >
              No data here yet
            </Typography>
          </Box>
        )}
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
};

export default Transactions;
