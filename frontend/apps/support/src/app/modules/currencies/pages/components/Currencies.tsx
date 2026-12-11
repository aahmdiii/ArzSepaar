import React, { useEffect, useState } from 'react';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import FilterSection from '../../core/components/FilterSection';
import TableSection from '../../core/components/TableSection';
import { currencyApi } from '../../core/service';
import { useMutation } from '@tanstack/react-query';
import { ICurrencies } from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const Currencies = () => {
  const [inputValues, setInputValues] = useState({
    name__icontains: '',
    network__name__icontains: '',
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
  const currencies = (params: any) => {
    getCurrencies(params, {
      onSuccess: ({ data }) => {
        setCurrenciesData(data?.results);
        setPageCount(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      },
    });
  };
  useEffect(() => {
    currencies({});
  }, []);
  const filterApply = (name: string, network: string) => {
    currencies({
      limit: 10,
      offset: 0,
      name__icontains: name,
      network__name__icontains: network
    });
  };
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    currencies({
      limit,
      offset,
      name__icontains: inputValues.name__icontains,
      network__name__icontains: inputValues.network__name__icontains,
    });
    setPage(newPage);
  };
  const closeFilter = () => {
    setInputValues({
      name__icontains: '',
      network__name__icontains: '',
    });
    filterApply('', '');
  };
  return (
    <Box>
      <ArzSepaarBaseCard title="Currencies">
        <FilterSection
          setInputValues={setInputValues}
          inputValues={inputValues}
          apply={() =>
            filterApply(inputValues.name__icontains, inputValues.network__name__icontains)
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

export default Currencies;
