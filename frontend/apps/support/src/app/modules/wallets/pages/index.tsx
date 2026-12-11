import Box from '@mui/material/Box';
import FilterSection from '../core/component/FilterSection';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import TableSection from '../core/component/TableSection';
import { useMutation } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { IListWallet } from '../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import { walletApi } from '../core/service';
import { IFilterSession } from '../core/model';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const Wallets = () => {
  const [walletsData, setWalletsData] = useState<IListWallet[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    address__icontains: '',
    shop: shop,
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getWallets,
    data,
    isLoading: loading,
  } = useMutation(walletApi.useWalletsApi);

  const wallet = (params: any) => {
    getWallets(params, {
      onSuccess: ({ data }) => {
        setWalletsData(data?.results);
        setPageCount(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      },
    });
  };
  useEffect(() => {
    wallet({ limit: 10, offset: 0, });
  }, []);
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    wallet({
      limit: limit,
      offset: offset,
      address__icontains: inputValues.address__icontains,
      shop: inputValues.shop,
    })
    setPage(newPage);
  };

  const filterApply = (
    address: string,
    shop: string | null
  ) => {
    wallet({
      limit: 10,
      offset: 0,
      address__icontains: address,
      shop,
    });
  };

  const closeFilter = () => {
    setInputValues({
      address__icontains: '',
      shop: '',
    });
    filterApply('', '');
  };

  useEffect(() => {
    filterApply('', shop);
  }, [shop]);
  return (
    <Box>
      <ArzSepaarBaseCard title="Wallets">
        <FilterSection
          setInputValues={setInputValues}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.address__icontains,
              inputValues.shop
            )
          }
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
        />
        <TableSection
          listWallet={walletsData}
          setWalletsData={setWalletsData}
        />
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

export default Wallets;
