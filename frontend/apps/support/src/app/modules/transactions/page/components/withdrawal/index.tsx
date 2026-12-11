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
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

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
    preliminary_transaction__shop__mock: false
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getWithdrawal,
    data,
    isLoading: loading,
  } = useMutation(requestApi.useWithdrawalApi);
  const withdrawal = (params: any) => {
    getWithdrawal(params, {
      onSuccess: ({ data }) => {
        setWithdrawalData(data?.results);
        setPageCountWithdrawals(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      },
    });
  };
  useEffect(() => {
    withdrawal({});
  }, []);

  const filterApply = (
    address: string,
    reference: string,
    type: string,
    status: string,
    createdAtLt: string,
    createdAtGt: string,
    shop: string | null,
    mock: boolean
  ) => {
    withdrawal({
      limit: 10,
      offset: 0,
      address__icontains: address,
      reference__icontains: reference,
      type,
      status,
      created_at__lt: createdAtLt,
      created_at__gt: createdAtGt,
      preliminary_transaction__shop: shop,
      preliminary_transaction__shop__mock: mock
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
      preliminary_transaction__shop: '',
      preliminary_transaction__shop__mock: false
    });
    filterApply('', '', '', '', '', '', '', false);
  };

  useEffect(() => {
    filterApply('', '', '', '', '', '', shop, false);
  }, [shop]);
  const handleChangePageWithdrawal = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    withdrawal({
      limit,
      offset,
      address__icontains: inputValues.address__icontains,
      reference__icontains: inputValues.reference__icontains,
      type: inputValues.type,
      status: inputValues.status,
      created_at__lt: inputValues.created_at__lt,
      created_at__gt: inputValues.created_at__gt,
      preliminary_transaction__shop: inputValues.preliminary_transaction__shop,
      preliminary_transaction__shop__mock: inputValues.preliminary_transaction__shop__mock
    })
    setPageWithdrawals(newPage);
  };
  return (
    <Box>
      <StyledContainer>
        <FilterSection
          setInputValues={setInputValues}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.address__icontains,
              inputValues.reference__icontains,
              inputValues.type,
              inputValues.status,
              inputValues.created_at__lt,
              inputValues.created_at__gt,
              inputValues.preliminary_transaction__shop,
              inputValues.preliminary_transaction__shop__mock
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
