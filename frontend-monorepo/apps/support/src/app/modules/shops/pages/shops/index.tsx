import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../../pages/shops/components/FilterSection';
import TableSection from '../../pages/shops/components/TableSection';
import {shopsApi} from '../../core/service';
import React, {useEffect, useState} from 'react';
import {IShopsList} from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';

const Shops = () => {
  const [shopsData, setShopsData] = useState<IShopsList[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const {
    mutate: getShops,
    data,
    isLoading: loading,
  } = shopsApi.useShopsApi();

  useEffect(() => {
    getShops({});
  }, [])
  useEffect(() => {
    setShopsData(data?.data?.results);
    if (data?.data) {
      setPageCount(Math.ceil(data?.data.count / 10));
    }
  }, [data]);
  const handleChangePage = (event: React.ChangeEvent<unknown>, newPage: number) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getShops({limit, offset});
    setPage(newPage);
  };
  return (
    <Box>
      <ZionBaseCard title="Shops">
        <FilterSection/>
        <TableSection listShops={shopsData}/>
      </ZionBaseCard>
      {
        data?.data.count > 0 && !loading && (
          <Stack padding="10px">
            <Pagination
              count={pageCount}
              page={page}
              shape="rounded"
              onChange={handleChangePage}
              size="small"
            />
          </Stack>
        )
      }
    </Box>
  );
}

export default Shops;
