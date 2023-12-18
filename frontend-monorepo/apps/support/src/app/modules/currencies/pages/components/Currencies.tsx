import React, { useEffect, useState } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import FilterSection from '../../core/components/FilterSection';
import TableSection from '../../core/components/TableSection';
import { currencyApi } from '../../core/service';
import { useMutation } from '@tanstack/react-query';
import { ICurrencies } from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';
import { IFilterSession } from '../../core/model';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const Currencies = () => {
  const [inputValues, setInputValues] = useState({
    name__icontains: '',
    network: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const [currenciesData, setCurrenciesData] = useState<
    ICurrencies[] | undefined
  >();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const {
    mutate: getCurrencies,
    data,
    isLoading: loading,
  } = useMutation(currencyApi.useCurrenciesApi);
  useEffect(() => {
    getCurrencies(
      {},
      {
        onSuccess: ({ data }) => {
          setCurrenciesData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, []);

  const currenciesFilter = ({
    limit,
    offset,
    name,
    network,
  }: IFilterSession) => {
    getCurrencies(
      { limit, offset, name__icontains: name, network: network },
      {
        onSuccess: ({ data }) => {
          setCurrenciesData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  };

  const filterApply = (name: string, network: string) => {
    currenciesFilter({
      limit: 10,
      offset: 0,
      name,
      network,
    });
  };
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getCurrencies(
      {
        limit,
        offset,
        name__icontains: inputValues.name__icontains,
        network: inputValues.network,
      },
      {
        onSuccess: ({ data }) => {
          setCurrenciesData(data?.results);
        },
      }
    );
    setPage(newPage);
  };
  const updateFilter = (value: {
    name__icontains: string;
    network: string;
  }) => {
    setInputValues({
      name__icontains: value.name__icontains,
      network: value.network,
    });
  };
  const closeFilter = () => {
    setInputValues({
      name__icontains: '',
      network: '',
    });
    filterApply('', '');
  };
  return (
    <Box>
      <ZionBaseCard title="Currencies">
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() =>
            filterApply(inputValues.name__icontains, inputValues.network)
          }
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
        />
        <TableSection listCurrencies={currenciesData} />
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

export default Currencies;
