import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import TableSection from './components/TableSection';
import { IFilterSectionWithdrawal, IListWithdrawal } from '../../../core/model';
import { requestApi } from '../../../core/service';
import { useMutation } from '@tanstack/react-query';
import StyledContainer from '../../../core/styled/bottom-components';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const Withdrawal = () => {
  const [withdrawalData, setWithdrawalData] = useState<
    IListWithdrawal[] | undefined
  >();
  const [pageCountWithdrawals, setPageCountWithdrawals] = useState<number>();
  const [pageWithdrawals, setPageWithdrawals] = useState(1);
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [inputValues, setInputValues] = useState({
    address__icontains: '',
    reference__icontains: '',
    status: '',
    type: '',
    created_at__gt: '',
    created_at__lt: '',
    preliminary_transaction__shop: shop,
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getWithdrawal,
    data,
    isLoading: loading,
  } = useMutation(requestApi.useWithdrawalApi);
  useEffect(() => {
    getWithdrawal(
      {},
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
          if (data) {
            setPageCountWithdrawals(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, []);

  const withdrawalFilter = ({
    limit,
    offset,
    address,
    reference,
    type,
    status,
    createdAtLt,
    createdAtGt,
    shop,
  }: IFilterSectionWithdrawal) => {
    getWithdrawal(
      {
        limit,
        offset,
        address__icontains: address,
        reference__icontains: reference,
        type,
        status,
        created_at__lt: createdAtLt,
        created_at__gt: createdAtGt,
        preliminary_transaction__shop: shop,
      },
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
          setPageCountWithdrawals(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (
    address: string,
    reference: string,
    type: string,
    status: string,
    createdAtLt: string,
    createdAtGt: string,
    shop: string | null
  ) => {
    withdrawalFilter({
      limit: 10,
      offset: 0,
      address,
      reference,
      type,
      status,
      createdAtLt,
      createdAtGt,
      shop
    });
  };
  const updateFilter = (value: {
    type: string;
    status: string;
    address__icontains: string;
    reference__icontains: string;
    created_at__lt: string;
    created_at__gt: string;
    preliminary_transaction__shop: string | null
  }) => {
    setInputValues({
      address__icontains: value.address__icontains,
      reference__icontains: value.reference__icontains,
      type: value.type,
      status: value.status,
      created_at__lt: value.created_at__lt,
      created_at__gt: value.created_at__gt,
      preliminary_transaction__shop: value.preliminary_transaction__shop
    });
  };

  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      address__icontains: '',
      reference__icontains: '',
      type: '',
      status: '',
      created_at__lt: '',
      created_at__gt: '',
      preliminary_transaction__shop: ''
    });
    filterApply('', '', '', '', '', '', '');
  };

  useEffect(() => {
    filterApply('', '', '', '', '', '', shop);
  }, [shop]);
  const handleChangePageWithdrawal = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getWithdrawal(
      {
        limit,
        offset,
        address__icontains: inputValues.address__icontains,
        reference__icontains: inputValues.reference__icontains,
        type: inputValues.type,
        status: inputValues.status,
        created_at__lt: inputValues.created_at__lt,
        created_at__gt: inputValues.created_at__gt,
        preliminary_transaction__shop: inputValues.preliminary_transaction__shop
      },
      {
        onSuccess: ({ data }) => {
          setWithdrawalData(data?.results);
          if (data) {
            setPageCountWithdrawals(Math.ceil(data.count / 10));
          }
        },
      }
    );
    setPageWithdrawals(newPage);
  };
  return (
    <Box>
      <StyledContainer>
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.address__icontains,
              inputValues.reference__icontains,
              inputValues.type,
              inputValues.status,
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
        <TableSection listWithdrawal={withdrawalData} />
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
            count={pageCountWithdrawals}
            page={pageWithdrawals}
            shape="rounded"
            onChange={handleChangePageWithdrawal}
            size="small"
          />
        </Stack>
      )}
    </Box>
  );
};

export default Withdrawal;
