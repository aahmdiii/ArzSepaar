import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import FilterSection from '../../pages/shops/components/FilterSection';
import TableSection from '../../pages/shops/components/TableSection';
import { shopsApi } from '../../core/service';
import React, { useEffect, useState } from 'react';
import { IShopsList } from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';
import { useMutation } from '@tanstack/react-query';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
const Shops = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const owner = urlParams.get('owner');
  const [shopsData, setShopsData] = useState<IShopsList[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    name__icontains: '',
    owner__email__icontains: '',
    active: '',
    owner: owner,
    created_at__gt: '',
    created_at__lt: '',
    mock: false
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getShops,
    data,
    isLoading: loading,
  } = useMutation(shopsApi.useShopsApi);

  const shop = (params: any) => {
    getShops(params, {
      onSuccess: ({ data }) => {
        setShopsData(data?.results);
        setPageCount(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      },
    });
  };

  useEffect(() => {
    shop({})
  }, [owner]);
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    shop({
      limit,
      offset,
      name__icontains: inputValues.name__icontains,
      owner__email__icontains: inputValues.owner__email__icontains,
      active: inputValues.active,
      owner: inputValues.owner,
      created_at__lt: inputValues.created_at__lt,
      created_at__gt: inputValues.created_at__gt,
      mock: inputValues.mock
    })
    setPage(newPage);
  };

  const filterApply = (
    name: string,
    email: string,
    active: string,
    owner: string | null,
    createdAtLt: string,
    createdAtGt: string,
    mock: boolean
  ) => {
    shop({
      limit: 10,
      offset: 0,
      name__icontains: name,
      owner__email__icontains: email,
      active: active,
      owner: owner,
      created_at__lt: createdAtLt,
      created_at__gt: createdAtGt,
      mock
    });
  };

  useEffect(() => {
    filterApply('', '', '', owner, '', '', false);
  }, [owner]);

  const [datePickerState, setDatePickerState] = useState<string[]>([]);
  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      name__icontains: '',
      owner__email__icontains: '',
      active: '',
      owner: '',
      created_at__lt: '',
      created_at__gt: '',
      mock: false
    });
    filterApply('', '', '', '', '', '', false);
  };
  return (
    <Box>
      <ArzSepaarBaseCard title="Shops">
        <FilterSection
          setInputValues={setInputValues}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.name__icontains,
              inputValues.owner__email__icontains,
              inputValues.active,
              inputValues.owner,
              inputValues.created_at__lt,
              inputValues.created_at__gt,
              inputValues.mock
            )
          }
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
          owner={owner}
          setDatePickerState={setDatePickerState}
          datePickerState={datePickerState}
        />
        <TableSection listShops={shopsData} />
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

export default Shops;
