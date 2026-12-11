import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import { useMutation } from '@tanstack/react-query';
import { requestApi } from '../../../core/service';
import React, { useEffect, useState } from 'react';
import {IFilterSectionPayment, IListPayment } from '../../../core/model';
import TableSection from './components/TabelSection';
import StyledContainer from '../../../core/styled/bottom-components';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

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
    status__in: [],
    preliminary_transaction__shop__owner__email__icontains: '',
    preliminary_transaction__shop__name__icontains: '',
    reference__icontains: '',
    type: '',
    transactions__transaction_hash__icontains: '',
    preliminary_transaction: '',
    created_at__gt: '',
    created_at__lt: '',
    preliminary_transaction__shop: shop,
    preliminary_transaction__shop__mock: false,
    currency__name: '',
    order_id__icontains: '',
    wallet__address: ''
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getPayments,
    data,
    isLoading: loading,
  } = useMutation(requestApi.usePayment);

  const payment = (params: any) => {
    getPayments(params, {
      onSuccess: ({ data }) => {
        setPaymentsData(data?.results);
        setPageCountPayment(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      },
    });
  };
  useEffect(() => {
    payment({limit: 10, offset: 0});
  }, []);
  const handleChangePagePayment = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    payment({
      limit,
      offset,
      type: inputValues.type,
      status: inputValues.status,
      status__in: inputValues.status__in.join(','),
      fee_paid_by_user: inputValues.fee_paid_by_user,
      fixed_rate: inputValues.fixed_rate,
      preliminary_transaction__shop__owner__email__icontains: inputValues.preliminary_transaction__shop__owner__email__icontains,
      reference__icontains: inputValues.reference__icontains,
      transactions__transaction_hash__icontains:
      inputValues.transactions__transaction_hash__icontains,
      created_at__lt: inputValues.created_at__lt,
      created_at__gt: inputValues.created_at__gt,
      preliminary_transaction__shop: inputValues.preliminary_transaction__shop,
      preliminary_transaction__shop__mock: inputValues.preliminary_transaction__shop__mock,
      currency__name: inputValues.currency__name,
      order_id__icontains: inputValues.order_id__icontains,
      wallet__address: inputValues.wallet__address
    })
    setPagePayment(newPage);
  };

  const filterApply = (
    type: string,
    status: string,
    status_in: string[],
    feePaidByUser: string,
    fixesRate: string,
    email: string,
    shopName: string,
    reference: string,
    transactionHash: string,
    invoiceId: string,
    createdAtLt: string,
    createdAtGt: string,
    shop: string | null,
    mock: boolean,
    currency__name: string,
    order_id__icontains: string,
    wallet__address: string
  ) => {
    payment({
      limit: 10,
      offset: 0,
      fee_paid_by_user: feePaidByUser,
      fixed_rate: fixesRate,
      preliminary_transaction: invoiceId,
      status,
      status__in: status_in.join(','),
      preliminary_transaction__shop__owner__email__icontains: email,
      preliminary_transaction__shop__name__icontains: shopName,
      reference__icontains: reference,
      type,
      transactions__transaction_hash__icontains: transactionHash,
      created_at__lt: createdAtLt,
      created_at__gt: createdAtGt,
      preliminary_transaction__shop: shop,
      preliminary_transaction__shop__mock: mock,
      currency__name,
      order_id__icontains,
      wallet__address
    });
  };

  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      fee_paid_by_user: '',
      fixed_rate: '',
      status: '',
      status__in: [],
      preliminary_transaction__shop__owner__email__icontains: '',
      preliminary_transaction__shop__name__icontains: '',
      reference__icontains: '',
      type: '',
      transactions__transaction_hash__icontains: '',
      created_at__lt: '',
      created_at__gt: '',
      preliminary_transaction__shop: '',
      preliminary_transaction__shop__mock: false,
      preliminary_transaction: '',
      currency__name: '',
      order_id__icontains: '',
      wallet__address: ''
    });
    filterApply('', '',[],'', '', '', '', '', '', '', '', '', '', false, '', '', '');
  };
  useEffect(() => {
    filterApply('', '',[],'', '', '', '', '', '', '', '', '', '', false, '', '', '');
  }, [shop]);
  return (
    <Box>
      <StyledContainer>
        <FilterSection
          setInputValues={setInputValues}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.type,
              inputValues.status,
              inputValues.status__in,
              inputValues.fee_paid_by_user,
              inputValues.fixed_rate,
              inputValues.preliminary_transaction__shop__owner__email__icontains,
              inputValues.preliminary_transaction__shop__name__icontains,
              inputValues.reference__icontains,
              inputValues.transactions__transaction_hash__icontains,
              inputValues.preliminary_transaction,
              inputValues.created_at__lt,
              inputValues.created_at__gt,
              inputValues.preliminary_transaction__shop,
              inputValues.preliminary_transaction__shop__mock,
              inputValues.currency__name,
              inputValues.order_id__icontains,
              inputValues.wallet__address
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
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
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
