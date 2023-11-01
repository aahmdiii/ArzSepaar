import React, {useEffect, useState} from 'react';
import Box from '@mui/material/Box';
import FilterSection from './component/FilterSection';
import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import TableSection from './component/TableSection';
import {useLocation, useNavigate} from 'react-router-dom';
import {IListIPs} from '../../core/model';
import {useMutation} from '@tanstack/react-query';
import {shopsApi} from '../../core/service';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';

const Ips = () => {
  const [ipsData, setIpsData] = useState<IListIPs[] | undefined>();
  const location = useLocation();
  const id = location.pathname.split('/')[3];
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const {
    mutate: getIps,
    data,
    isLoading: loading,
  } = useMutation(shopsApi.useIpsApi);

  useEffect(() => {
    getIps(
      {
        id: id,
        params: {
          limit: 10,
          offset: 0,
        }
      },
      {
        onSuccess: ({data}) => {
          setIpsData(data?.results);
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
    getIps({
      id: id,
      params: {
        limit: limit,
        offset: offset,
      }
    },
    {
      onSuccess: ({data}) => {
        setIpsData(data?.results);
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
        title="IPs"
        labelButton="create"
        callBack={() => navigate(`/shops/ips/${id}/create-ip`)}
      >
        <FilterSection/>
        <TableSection listIPs={ipsData}/>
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

export default Ips;
