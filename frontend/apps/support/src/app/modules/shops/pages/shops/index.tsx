import { ZionBaseCard } from '@new-zion/theme-ui';
import FilterSection from '../../pages/shops/components/FilterSection';
import TableSection from '../../pages/shops/components/TableSection';
import { shopsApi } from '../../core/service';
import React, { useEffect, useState } from 'react';
import { IShopsList } from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Box from '@mui/material/Box';
import { useMutation } from '@tanstack/react-query';
import { IFilterSession } from '../../core/model';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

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
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getShops,
    data,
    isLoading: loading,
  } = useMutation(shopsApi.useShopsApi);

  useEffect(() => {
    getShops(
      {},
      {
        onSuccess: ({ data }) => {
          setShopsData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  }, [owner]);
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getShops(
      {
        limit,
        offset,
        name__icontains: inputValues.name__icontains,
        owner__email__icontains: inputValues.owner__email__icontains,
        active: inputValues.active,
        owner: inputValues.owner,
        created_at__lt: inputValues.created_at__lt,
        created_at__gt: inputValues.created_at__gt,
      },
      {
        onSuccess: ({ data }) => {
          setShopsData(data?.results);
          setTotalCount(data.count);
        },
      }
    );
    setPage(newPage);
  };

  const shopsFilter = ({
    limit,
    offset,
    name,
    email,
    active,
    owner,
    createdAtLt,
    createdAtGt,
  }: IFilterSession) => {
    getShops(
      {
        limit,
        offset,
        name__icontains: name,
        owner__email__icontains: email,
        active: active,
        owner: owner,
        created_at__lt: createdAtLt,
        created_at__gt: createdAtGt,
      },
      {
        onSuccess: ({ data }) => {
          setShopsData(data?.results);
          setTotalCount(data.count);
          setPageCount(Math.ceil(data.count / 10));
        },
      }
    );
  };

  const filterApply = (
    name: string,
    email: string,
    active: string,
    owner: string | null,
    createdAtLt: string,
    createdAtGt: string
  ) => {
    shopsFilter({
      limit: 10,
      offset: 0,
      name,
      email,
      active,
      owner,
      createdAtLt,
      createdAtGt,
    });
  };

  useEffect(() => {
    filterApply('', '', '', owner, '', '');
  }, [owner]);
  const updateFilter = (value: {
    name__icontains: string;
    owner__email__icontains: string;
    active: string;
    owner: string | null;
    created_at__lt: string;
    created_at__gt: string;
  }) => {
    setInputValues({
      name__icontains: value.name__icontains,
      owner__email__icontains: value.owner__email__icontains,
      active: value.active,
      owner: value.owner,
      created_at__lt: value.created_at__lt,
      created_at__gt: value.created_at__gt,
    });
  };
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
    });
    filterApply('', '', '', '', '', '');
  };
  return (
    <Box>
      <ZionBaseCard title="Shops">
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.name__icontains,
              inputValues.owner__email__icontains,
              inputValues.active,
              inputValues.owner,
              inputValues.created_at__lt,
              inputValues.created_at__gt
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

export default Shops;
