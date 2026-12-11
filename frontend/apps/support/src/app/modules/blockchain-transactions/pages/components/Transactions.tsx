import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import FilterSection from '../../core/components/FilterSection';
import TableSection from '../../core/components/TableSection';
import Box from '@mui/material/Box';
import { transactionApi } from '../../core/service';
import { useMutation } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { IListTransaction } from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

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
    transaction_request__preliminary_transaction__shop__mock: false,
    currency__name: '',
    transaction_request__preliminary_transaction__shop__owner__email__icontains: ''
  })
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getTransactions,
    data,
    isLoading: loading,
  } = useMutation(transactionApi.useTransactionApi);
  const transactions = (params: any) => {
    getTransactions(params, {
      onSuccess: ({ data }) => {
        setTransactionData(data?.results);
        setPageCount(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      },
    });
  };
  useEffect(() => {
    transactions({});
  }, []);
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    transactions({
      limit: limit,
      offset: offset,
      transaction_hash: inputValues.transaction_hash,
      type: inputValues.type,
      transaction_request__preliminary_transaction__shop:
      inputValues.transaction_request__preliminary_transaction__shop,
      created_at__lt: inputValues.created_at__lt,
      created_at__gt: inputValues.created_at__gt,
      transaction_request__preliminary_transaction__shop__mock: inputValues.transaction_request__preliminary_transaction__shop__mock,
      currency__name: inputValues.currency__name,
      transaction_request__preliminary_transaction__shop__owner__email__icontains: inputValues.transaction_request__preliminary_transaction__shop__owner__email__icontains
    })
    setPage(newPage);
  };

  const filterApply = (
    transactionHash: string,
    type: string,
    shop: string | null,
    createdAtLt: string,
    createdAtGt: string,
    mock: boolean,
    currency__name: string,
    transaction_request__preliminary_transaction__shop__owner__email__icontains: string
  ) => {
    transactions({
      limit: 10,
      offset: 0,
      transaction_hash: transactionHash,
      type,
      transaction_request__preliminary_transaction__shop: shop,
      created_at__lt: createdAtLt,
      created_at__gt: createdAtGt,
      transaction_request__preliminary_transaction__shop__mock: mock,
      currency__name,
      transaction_request__preliminary_transaction__shop__owner__email__icontains
    })
  };

  useEffect(() => {
    filterApply('', '', shop, '', '', false, '', '');
  }, [shop]);
  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      transaction_hash: '',
      type: '',
      transaction_request__preliminary_transaction__shop: '',
      created_at__lt: '',
      created_at__gt: '',
      transaction_request__preliminary_transaction__shop__mock: false,
      currency__name: '',
      transaction_request__preliminary_transaction__shop__owner__email__icontains: ''
    })
    filterApply('', '', '', '', '', false, '', '');
  };
  return (
    <Box>
      <ArzSepaarBaseCard title="Blockchain transactions">
        <FilterSection
          setInputValues={setInputValues}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.transaction_hash,
              inputValues.type,
              inputValues.transaction_request__preliminary_transaction__shop,
              inputValues.created_at__lt,
              inputValues.created_at__gt,
              inputValues.transaction_request__preliminary_transaction__shop__mock,
              inputValues.currency__name,
              inputValues.transaction_request__preliminary_transaction__shop__owner__email__icontains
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
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
            >
              No data here yet
            </Typography>
          </Box>
        )}
      </ArzSepaarBaseCard>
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
