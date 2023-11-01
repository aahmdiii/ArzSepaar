import Box from '@mui/material/Box';
import FilterSection from './component/FilterSection';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import TableSection from './component/TableSection';
import {useNavigate} from 'react-router-dom';
import {useLocation} from 'react-router-dom';
import {useMutation} from '@tanstack/react-query';
import {shopsApi} from '@support/app/modules/shops/core/service';
import React, {useEffect, useState} from 'react';
import {IListWallet} from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';

const Wallets = () => {
  const [walletsData, setWalletsData] = useState<IListWallet[] | undefined>();
  const location = useLocation();
  const id = location.pathname.split('/')[3];
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const {
    mutate: getWallets,
    data,
    isLoading: loading
  } = useMutation(shopsApi.useWalletsApi);

  useEffect(() => {
    getWallets(
      {
        id: id,
        params: {
          limit: 10,
          offset: 0,
        }
      },
      {
        onSuccess: ({data}) => {
          setWalletsData(data?.results);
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
    getWallets({
      id: id,
      params: {
        limit: limit,
        offset: offset,
      }
    },
    {
      onSuccess: ({data}) => {
        setWalletsData(data?.results);
      },
    });
    setPage(newPage);
  };
  const navigate = useNavigate();
  return (
    <Box>
      <Back link="/shops"/>
      <Divider sx={{marginBottom: '20px'}}/>
      <ZionBaseCard
        title="Wallets"
        labelButton="Create"
        callBack={() => navigate(`/shops/wallets/${id}/create-wallet`)}
      >
        <FilterSection/>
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
