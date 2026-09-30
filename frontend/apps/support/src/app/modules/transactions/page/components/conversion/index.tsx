import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import TableSection from './components/TableSection';
import { IConversion } from '../../../core/model';
import { requestApi } from '../../../core/service';
import { useMutation } from '@tanstack/react-query';
import StyledContainer from '../../../core/styled/bottom-components';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const Conversion = () => {
  const [conversionsData, setConversionsData] = useState<
    IConversion[] | undefined
  >();
  const [pageCountConversion, setPageCountConversion] = useState<number>();
  const [pageConversion, setPageConversion] = useState(1);
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [inputValues, setInputValues] = useState({
    type: '',
    status: '',
    created_at__gt: '',
    created_at__lt: '',
    preliminary_transaction__shop: shop,
    preliminary_transaction__shop__mock: false,
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getConversions,
    data,
    isLoading: loading,
  } = useMutation(requestApi.useConversionApi);

  const conversion = (params: any) => {
    getConversions(params, {
      onSuccess: ({ data }) => {
        setConversionsData(data?.results);
        setPageCountConversion(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      },
    });
  };

  useEffect(() => {
    conversion({})
  }, []);

  const filterApply = (
    type: string,
    status: string,
    createdAtLt: string,
    createdAtGt: string,
    shop: string | null,
    mock: boolean
  ) => {
    conversion({
      limit: 10,
      offset: 0,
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
      type: '',
      status: '',
      created_at__lt: '',
      created_at__gt: '',
      preliminary_transaction__shop: '',
      preliminary_transaction__shop__mock: false
    });
    filterApply('', '', '', '', '', false);
  };
  useEffect(() => {
    filterApply('', '', '', '', shop, false);
  }, [shop]);
  const handleChangePageConversion = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    conversion({
      limit,
      offset,
      type: inputValues.type,
      status: inputValues.status,
      created_at__lt: inputValues.created_at__lt,
      created_at__gt: inputValues.created_at__gt,
      preliminary_transaction__shop: inputValues.preliminary_transaction__shop,
      preliminary_transaction__shop__mock: inputValues.preliminary_transaction__shop__mock
    })
    setPageConversion(newPage);
  };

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
        <TableSection listConversion={conversionsData} />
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
            count={pageCountConversion}
            page={pageConversion}
            shape="rounded"
            onChange={handleChangePageConversion}
            size="small"
          />
        </Stack>
      )}
    </Box>
  );
};

export default Conversion;
