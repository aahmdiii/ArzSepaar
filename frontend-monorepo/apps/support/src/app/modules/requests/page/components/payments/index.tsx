import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import {useMutation} from '@tanstack/react-query';
import {requestApi} from '../../../core/service';
import React, {useEffect, useState} from 'react';
import {IFilterSectionPayment, IListPayment} from '../../../core/model';
import TableSection from './components/TabelSection';
import StyledContainer from '../../../core/styled/bottom-components';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';

const Payments = () => {
  const [paymentsData, setPaymentsData] = useState<IListPayment[] | undefined>();
  const [pagePayment, setPagePayment] = useState(1);
  const [pageCountPayment, setPageCountPayment] = useState<number>();
  const [inputValues, setInputValues] = useState({
    fee_paid_by_user: '',
    fixed_rate: '',
    status: '',
    order_id__icontains: '',
    reference__icontains: '',
    type: '',
    transactions__transaction_hash__icontains: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getPayments,
    data,
    isLoading: loading,
  } = useMutation(requestApi.usePayment);
  useEffect(() => {
    getPayments(
      {limit: 10, offset: 0},
      {
        onSuccess: ({data}) => {
          setPaymentsData(data?.results);
          if (data) {
            setPageCountPayment(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, []);
  const handleChangePagePayment = (event: React.ChangeEvent<unknown>, newPage: number) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getPayments({limit, offset}, {
      onSuccess: () => {
        getPayments({limit, offset}, {
          onSuccess: ({data}) => {
            setPaymentsData(data?.results);
            if (data) {
              setPageCountPayment(Math.ceil(data.count / 10));
            }
          }
        });
      }
    });
    setPagePayment(newPage);
  };

  const paymentFilter = (
    {
      limit,
      offset,
      type,
      status,
      feePaidByUser,
      fixesRate,
      orderId,
      reference,
      transactionHash,
    }: IFilterSectionPayment
  ) => {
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
      }, {
        onSuccess: ({data}) => {
          setPaymentsData(data?.results);
          setPageCountPayment(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        }
      }
    );
  }

  const filterApply = (
    type: string,
    status: string,
    feePaidByUser: string,
    fixesRate: string,
    orderId: string,
    reference: string,
    transactionHash: string,
  ) => {
    paymentFilter(
      {
        limit: 10,
        offset: 0,
        type,
        status,
        feePaidByUser,
        fixesRate,
        orderId,
        reference,
        transactionHash,
      }
    );
  };
  const updateFilter = (value: {
    fee_paid_by_user: string,
    fixed_rate: string,
    status: string,
    order_id__icontains: string,
    reference__icontains: string,
    type: string,
    transactions__transaction_hash__icontains: string,
  }) => {
    setInputValues({
      type: value.type,
      status: value.status,
      fee_paid_by_user: value.fee_paid_by_user,
      fixed_rate: value.fixed_rate,
      order_id__icontains: value.order_id__icontains,
      reference__icontains: value.reference__icontains,
      transactions__transaction_hash__icontains: value.transactions__transaction_hash__icontains,
    });
  };

  const closeFilter = () => {
    setInputValues({
      fee_paid_by_user: '',
      fixed_rate: '',
      status: '',
      order_id__icontains: '',
      reference__icontains: '',
      type: '',
      transactions__transaction_hash__icontains: '',
    })
    filterApply('', '', '', '', '', '', '');
  };
  return (
    <Box>
      <StyledContainer>
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() => filterApply(
            inputValues.type,
            inputValues.status,
            inputValues.fee_paid_by_user,
            inputValues.fixed_rate,
            inputValues.order_id__icontains,
            inputValues.reference__icontains,
            inputValues.transactions__transaction_hash__icontains,
          )}
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
        />
        <TableSection listPayment={paymentsData}/>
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
}

export default Payments;
