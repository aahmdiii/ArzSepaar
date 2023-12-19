import Box from '@mui/material/Box';
import FilterSection from '../core/component/FilterSection';
import { ZionBaseCard } from '@new-zion/theme-ui';
import TableSection from '../core/component/TableSection';
import { useMutation } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { IListWallet } from '../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import { walletApi } from '../core/service';
import { IFilterSession } from '../core/model';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const Wallets = () => {
  const [walletsData, setWalletsData] = useState<IListWallet[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    address__icontains: '',
    status: '',
    shop: shop,
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getWallets,
    data,
    isLoading: loading,
  } = useMutation(walletApi.useWalletsApi);

  useEffect(() => {
    getWallets(
      {
        limit: 10,
        offset: 0,
      },
      {
        onSuccess: ({ data }) => {
          setWalletsData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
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
    getWallets(
      {
        limit: limit,
        offset: offset,
        address__icontains: inputValues.address__icontains,
        status: inputValues.status,
        shop: inputValues.shop,
      },
      {
        onSuccess: ({ data }) => {
          setWalletsData(data?.results);
        },
      }
    );
    setPage(newPage);
  };

  const walletFilter = ({
    limit,
    offset,
    address,
    status,
    shop,
  }: IFilterSession) => {
    getWallets(
      {
        limit,
        offset,
        address__icontains: address,
        status,
        shop,
      },
      {
        onSuccess: ({ data }) => {
          setWalletsData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
  };

  const filterApply = (
    address: string,
    status: string,
    shop: string | null
  ) => {
    walletFilter({
      limit: 10,
      offset: 0,
      address,
      status,
      shop,
    });
  };

  const updateFilter = (value: {
    address__icontains: string;
    status: string;
    shop: string | null;
  }) => {
    setInputValues({
      address__icontains: value.address__icontains,
      status: value.status,
      shop: value.shop,
    });
  };

  const closeFilter = () => {
    setInputValues({
      address__icontains: '',
      status: '',
      shop: '',
    });
    filterApply('', '', '');
  };

  useEffect(() => {
    filterApply('', '', shop);
  }, [shop]);
  return (
    <Box>
      <ZionBaseCard title="Wallets">
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.address__icontains,
              inputValues.status,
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

export default Wallets;
