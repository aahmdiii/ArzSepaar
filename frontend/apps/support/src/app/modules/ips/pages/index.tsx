import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import FilterSection from '../core/component/FilterSection';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import TableSection from '../core/component/TableSection';
import { IListIPs } from '../core/model';
import { useMutation } from '@tanstack/react-query';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import { ipsApi } from '../core/service';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
const Ips = () => {
  const [ipsData, setIpsData] = useState<IListIPs[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const urlParams = new URLSearchParams(window.location.search);
  const shop = urlParams.get('shop');
  const [inputValues, setInputValues] = useState({
    address__icontains: '',
    status: '',
    shop: shop,
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getIps,
    data,
    isLoading: loading,
  } = useMutation(ipsApi.useIpApi);

  const ips = (params: any) => {
    getIps(params, {
      onSuccess: ({ data }) => {
        setIpsData(data?.results);
        setPageCount(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      },
    });
  };
  useEffect(() => {
    ips({
      limit: 10,
      offset: 0,
    })
  }, []);

  const filterApply = (
    address: string,
    status: string,
    shop: string | null
  ) => {
    ips({
      limit: 10,
      offset: 0,
      address__icontains: address,
      status,
      shop,
    });
  };

  useEffect(() => {
    filterApply('', '', shop);
  }, [shop]);

  const closeFilter = () => {
    setInputValues({
      address__icontains: '',
      status: '',
      shop: '',
    });
    filterApply('', '', '');
  };
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    ips({
      limit: limit,
      offset: offset,
      address__icontains: inputValues.address__icontains,
      status: inputValues.status,
      shop: inputValues.shop,
    })
    setPage(newPage);
  };

  return (
    <Box>
      <ArzSepaarBaseCard title="IPs">
        <FilterSection
          setInputValues={setInputValues}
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
        <TableSection listIPs={ipsData} setIpsData={setIpsData} />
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

export default Ips;
