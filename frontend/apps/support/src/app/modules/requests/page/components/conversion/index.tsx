import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import TableSection from './components/TableSection';
import { IConversion, IFilterSectionConversion } from '../../../core/model';
import { requestApi } from '../../../core/service';
import { useMutation } from '@tanstack/react-query';
import StyledContainer from '../../../core/styled/bottom-components';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const Conversion = () => {
  const [conversionsData, setConversionsData] = useState<
    IConversion[] | undefined
  >();
  const [pageCountConversion, setPageCountConversion] = useState<number>();
  const [pageConversion, setPageConversion] = useState(1);
  const [inputValues, setInputValues] = useState({
    type: '',
    status: '',
    created_at__gt: '',
    created_at__lt: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getConversions,
    data,
    isLoading: loading,
  } = useMutation(requestApi.useConversionApi);

  useEffect(() => {
    getConversions(
      {},
      {
        onSuccess: ({ data }) => {
          setConversionsData(data?.results);
          if (data) {
            setPageCountConversion(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, []);

  const conversionFilter = ({
    limit,
    offset,
    type,
    status,
    createdAtLt,
    createdAtGt,
  }: IFilterSectionConversion) => {
    getConversions(
      {
        limit,
        offset,
        type,
        status,
        created_at__lt: createdAtLt,
        created_at__gt: createdAtGt,
      },
      {
        onSuccess: ({ data }) => {
          setConversionsData(data?.results);
          setPageCountConversion(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (
    type: string,
    status: string,
    createdAtLt: string,
    createdAtGt: string
  ) => {
    conversionFilter({
      limit: 10,
      offset: 0,
      type,
      status,
      createdAtLt,
      createdAtGt,
    });
  };
  const updateFilter = (value: {
    type: string;
    status: string;
    created_at__lt: string;
    created_at__gt: string;
  }) => {
    setInputValues({
      type: value.type,
      status: value.status,
      created_at__lt: value.created_at__lt,
      created_at__gt: value.created_at__gt,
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
    });
    filterApply('', '', '', '');
  };
  const handleChangePageConversion = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getConversions(
      {
        limit,
        offset,
        type: inputValues.type,
        status: inputValues.status,
        created_at__lt: inputValues.created_at__lt,
        created_at__gt: inputValues.created_at__gt,
      },
      {
        onSuccess: ({ data }) => {
          setConversionsData(data?.results);
        },
      }
    );
    setPageConversion(newPage);
  };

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
        <TableSection listConversion={conversionsData} />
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
