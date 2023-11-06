import Box from '@mui/material/Box';
import FilterSection from '../core/component/FilterSection';
import {ZionBaseCard} from '@new-zion/theme-ui';
import TableSection from '../core/component/TableSection';
import {useMutation} from '@tanstack/react-query';
import React, {useEffect, useState} from 'react';
import {IListWallet} from '../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import {walletApi} from '../core/service';
import {IFilterSession} from '../core/model';

const Wallets = () => {
  const [walletsData, setWalletsData] = useState<IListWallet[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    address__icontains: '',
    status: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getWallets,
    data,
    isLoading: loading
  } = useMutation(walletApi.useWalletsApi);

  useEffect(() => {
    getWallets(
      {
        limit: 10,
        offset: 0,
      },
      {
        onSuccess: ({data}) => {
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
    getWallets({
      limit: limit,
      offset: offset,
    },
    {
      onSuccess: ({data}) => {
        setWalletsData(data?.results);
      },
    });
    setPage(newPage);
  };

  const walletFilter = (
    {
      limit,
      offset,
      address,
      status,
    }: IFilterSession
  ) => {
    getWallets(
      {
        limit,
        offset,
        address__icontains: address,
        status,
      }, {
        onSuccess: ({data}) => {
          setWalletsData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        }
      }
    );
  }

  const filterApply = (
    address: string,
    status: string,
  ) => {
    walletFilter(
      {
        limit: 10,
        offset: 0,
        address,
        status,
      }
    );
  };
  const updateFilter = (value: {
    address__icontains: string,
    status: string,
  }) => {
    setInputValues({
      address__icontains: value.address__icontains,
      status: value.status,
    });
  };

  const closeFilter = () => {
    setInputValues({
      address__icontains: '',
      status: '',
    })
    filterApply('', '');
  };
  return (
    <Box>
      <ZionBaseCard
        title="Wallets"
      >
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() => filterApply(
            inputValues.address__icontains,
            inputValues.status,
          )}
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
        />
        <TableSection listWallet={walletsData}/>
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
}

export default Wallets;
