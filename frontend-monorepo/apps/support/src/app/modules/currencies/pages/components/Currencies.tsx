import React, {useEffect, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../../core/components/FilterSection';
import TableSection from '../../core/components/TableSection';
import {currencyApi} from '../../core/service';
import {useMutation} from '@tanstack/react-query';
import {ICurrencies} from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';

const Currencies = () => {
  const [currenciesData, setCurrenciesData] = useState<ICurrencies[] | undefined>();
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
        onSuccess: ({data}) => {
          setCurrenciesData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
          }
        },
      }
    );
  }, []);

  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getCurrencies({limit, offset},
      {
        onSuccess: ({data}) => {
          setCurrenciesData(data?.results);
        },
      });
    setPage(newPage);
  };
  return (
    <Box>
      <ZionBaseCard title="Currencies">
        <FilterSection/>
        <TableSection listCurrencies={currenciesData}/>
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
