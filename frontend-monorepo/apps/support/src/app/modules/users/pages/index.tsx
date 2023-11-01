import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../core/components/FilterSection';
import TableSection from '../core/components/TableSection';
import {usersApi} from '../core/service';
import React, {useEffect, useState} from 'react';
import {IUserList} from '../core/model';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import {useMutation} from '@tanstack/react-query';

const Users = () => {

  // ------------------------ variables ------------------------------

  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);

  const {
    mutate: getUsers,
    data,
    isLoading: loading,
  } = useMutation(usersApi.useUsersApi, {
    onSuccess: ({data}) => {
      setUserData(data?.results);
      if (data) {
        setPageCount(Math.ceil(data.count / 10));
      }
    },
  });
  const [dataUsers, setUserData] = useState<IUserList[] | undefined>();

  // ------------------------ methods ------------------------------
  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getUsers({limit, offset}, {
      onSuccess: ({data}) => {
        setUserData(data?.results);
      },
    });
    setPage(newPage);
  };

  // ------------------------ useEffect ------------------------------
  useEffect(() => {
    getUsers({});
  }, []);


  // ------------------------ template ------------------------------
  return (
    <Box>
      <ZionBaseCard title="Users">
        <FilterSection/>
        <TableSection list={dataUsers}/>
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
