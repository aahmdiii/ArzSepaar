import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import { useMutation } from '@tanstack/react-query';
import { requestApi } from '../../../core/service';
import React, { useEffect, useState } from 'react';
import { IFilterSectionPayment, IListPayment } from '../../../core/model';
import TableSection from './components/TabelSection';
import StyledContainer from '../../../core/styled/bottom-components';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const Payments = () => {
  const [paymentsData, setPaymentsData] = useState<
    IListPayment[] | undefined
  >();
  const [pagePayment, setPagePayment] = useState(1);
  const [pageCountPayment, setPageCountPayment] = useState<number>();
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [inputValues, setInputValues] = useState({
    fee_paid_by_user: '',
    fixed_rate: '',
    status: '',
    order_id__icontains: '',
    reference__icontains: '',
    type: '',
    transactions__transaction_hash__icontains: '',
    created_at__gt: '',
    created_at__lt: '',
    preliminary_transaction__shop: shop
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getPayments,
    data,
    isLoading: loading,
  } = useMutation(requestApi.usePayment);
  useEffect(() => {
    getPayments(
      { limit: 10, offset: 0 },
      {
        onSuccess: ({ data }) => {
          setPaymentsData(data?.results);
          if (data) {
            setPageCountPayment(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, []);
  const handleChangePagePayment = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getPayments(
      {
        limit,
        offset,
        type: inputValues.type,
        status: inputValues.status,
        fee_paid_by_user: inputValues.fee_paid_by_user,
        fixed_rate: inputValues.fixed_rate,
        order_id__icontains: inputValues.order_id__icontains,
        reference__icontains: inputValues.reference__icontains,
        transactions__transaction_hash__icontains:
          inputValues.transactions__transaction_hash__icontains,
        created_at__lt: inputValues.created_at__lt,
        created_at__gt: inputValues.created_at__gt,
        preliminary_transaction__shop: inputValues.preliminary_transaction__shop
      },
      {
        onSuccess: ({data}) => {
          setPaymentsData(data?.results);
          if (data) {
            setPageCountPayment(Math.ceil(data.count / 10));
          }
        },
      }
    );
    setPagePayment(newPage);
  };

  const paymentFilter = ({
    limit,
    offset,
    type,
    status,
    feePaidByUser,
    fixesRate,
    orderId,
    reference,
    transactionHash,
    createdAtLt,
    createdAtGt,
    shop,
  }: IFilterSectionPayment) => {
    getPayments(
      {
        limit,
        offset,
        fee_paid_by_user: feePaidByUser,
        fixed_rate: fixesRate,
        status,
        order_id__icontains: orderId,
        reference__icontains: reference,
        type,
        transactions__transaction_hash__icontains: transactionHash,
        created_at__lt: createdAtLt,
        created_at__gt: createdAtGt,
        preliminary_transaction__shop: shop
      },
      {
        onSuccess: ({ data }) => {
          if (data) {
            setPaymentsData(data?.results);
            setPageCountPayment(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  };

  const filterApply = (
    type: string,
    status: string,
    feePaidByUser: string,
    fixesRate: string,
    orderId: string,
    reference: string,
    transactionHash: string,
    createdAtLt: string,
    createdAtGt: string,
    shop: string | null
  ) => {
    paymentFilter({
      limit: 10,
      offset: 0,
      type,
      status,
      feePaidByUser,
      fixesRate,
      orderId,
      reference,
      transactionHash,
      createdAtLt,
      createdAtGt,
      shop
    });
  };
  const updateFilter = (value: {
    fee_paid_by_user: string;
    fixed_rate: string;
    status: string;
    order_id__icontains: string;
    reference__icontains: string;
    type: string;
    transactions__transaction_hash__icontains: string;
    created_at__lt: string;
    created_at__gt: string;
    preliminary_transaction__shop: string | null
  }) => {
    setInputValues({
      type: value.type,
      status: value.status,
      fee_paid_by_user: value.fee_paid_by_user,
      fixed_rate: value.fixed_rate,
      order_id__icontains: value.order_id__icontains,
      reference__icontains: value.reference__icontains,
      transactions__transaction_hash__icontains:
        value.transactions__transaction_hash__icontains,
      created_at__lt: value.created_at__lt,
      created_at__gt: value.created_at__gt,
      preliminary_transaction__shop: value.preliminary_transaction__shop
    });
  };
  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      fee_paid_by_user: '',
      fixed_rate: '',
      status: '',
      order_id__icontains: '',
      reference__icontains: '',
      type: '',
      transactions__transaction_hash__icontains: '',
      created_at__lt: '',
      created_at__gt: '',
      preliminary_transaction__shop: ''
    });
    filterApply('', '', '', '', '', '', '', '', '', '');
  };
  useEffect(() => {
    filterApply('', '', '', '', '', '', '', '', '', shop);
  }, [shop]);
  return (
    <Box>
      <StyledContainer>
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.type,
              inputValues.status,
              inputValues.fee_paid_by_user,
              inputValues.fixed_rate,
              inputValues.order_id__icontains,
              inputValues.reference__icontains,
              inputValues.transactions__transaction_hash__icontains,
              inputValues.created_at__lt,
              inputValues.created_at__gt,
              inputValues.preliminary_transaction__shop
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
        <TableSection listPayment={paymentsData} />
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
      </StyledContainer>
      {data?.data.count > 0 && !loading && (
        <Stack padding="10px">
          <Pagination
            count={pageCountPayment}
            page={pagePayment}
            shape="rounded"
            onChange={handleChangePagePayment}
            size="small"
          />
        </Stack>
      )}
    </Box>
  );
};

export default Payments;
