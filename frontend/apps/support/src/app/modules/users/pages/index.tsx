import { ZionBaseCard } from '@new-zion/theme-ui';
import FilterSection from '../core/components/FilterSection';
import TableSection from '../core/components/TableSection';
import { usersApi } from '../core/service';
import React, { useEffect, useState } from 'react';
import { IUserList } from '../core/model';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import { useMutation } from '@tanstack/react-query';
import { IFilterSession } from '../core/model';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const Users = () => {
  // ------------------------ variables ------------------------------

  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [inputValues, setInputValues] = useState({
    first_name__icontains: '',
    last_name__icontains: '',
    email__icontains: '',
    status: '',
    date_joined__gt: '',
    date_joined__lt: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getUsers,
    data,
    isLoading: loading,
  } = useMutation(usersApi.useUsersApi, {
    onSuccess: ({ data }) => {
      setUserData(data?.results);
      if (data) {
        setPageCount(Math.ceil(data.count / 10));
        setTotalCount(data.count);
      }
    },
  });
  const [dataUsers, setUserData] = useState<IUserList[] | undefined>();

  // ------------------------ methods ------------------------------

  useEffect(() => {
    getUsers({});
  }, []);

  // ------------------------ filter --------------------------------
  const usersFilter = ({
    limit,
    offset,
    firstName,
    lastName,
    email,
    status,
    dateJoinedGt,
    dateJoinedLt,
  }: IFilterSession) => {
    getUsers(
      {
        limit,
        offset,
        first_name__icontains: firstName,
        last_name__icontains: lastName,
        email__icontains: email,
        status: status,
        date_joined__gt: dateJoinedGt,
        date_joined__lt: dateJoinedLt,
      },
      {
        onSuccess: ({ data }) => {
          setUserData(data?.results);
        },
      }
    );
  };

  const filterApply = (
    firstName: string,
    lastName: string,
    email: string,
    status: string,
    dateJoinedGt: string,
    dateJoinedLt: string
  ) => {
    usersFilter({
      limit: 10,
      offset: 0,
      firstName,
      lastName,
      email,
      status,
      dateJoinedGt,
      dateJoinedLt,
    });
  };
  const updateFilter = (value: {
    first_name__icontains: string;
    last_name__icontains: string;
    email__icontains: string;
    status: string;
    date_joined__gt: string;
    date_joined__lt: string;
  }) => {
    setInputValues({
      first_name__icontains: value.first_name__icontains,
      last_name__icontains: value.last_name__icontains,
      email__icontains: value.email__icontains,
      status: value.status,
      date_joined__gt: value.date_joined__gt,
      date_joined__lt: value.date_joined__lt,
    });
  };

  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      first_name__icontains: '',
      last_name__icontains: '',
      email__icontains: '',
      status: '',
      date_joined__gt: '',
      date_joined__lt: '',
    });
    filterApply('', '', '', '', '', '');
  };
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getUsers(
      {
        limit,
        offset,
        first_name__icontains: inputValues.first_name__icontains,
        last_name__icontains: inputValues.last_name__icontains,
        email__icontains: inputValues.email__icontains,
        status: inputValues.status,
        date_joined__gt: inputValues.date_joined__gt,
        date_joined__lt: inputValues.date_joined__lt,
      },
      {
        onSuccess: ({ data }) => {
          setUserData(data?.results);
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        },
      }
    );
    setPage(newPage);
  };
  // ------------------------ template ------------------------------
  return (
    <Box>
      <ZionBaseCard title="Users">
        <FilterSection
          setInputValues={updateFilter}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.first_name__icontains,
              inputValues.last_name__icontains,
              inputValues.email__icontains,
              inputValues.status,
              inputValues.date_joined__gt,
              inputValues.date_joined__lt
            )
          }
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
          setDatePickerState={setDatePickerState}
          datePickerState={datePickerState}
        />
        <TableSection list={dataUsers} />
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

export default Users;
