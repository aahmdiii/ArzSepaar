import React, {useEffect, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../core/components/FilterSection';
import TableSection from '../core/components/Table';
import {useMutation} from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import {sessionApi} from '../core/service';
import {IListSession} from '../core/model';

const Sessions = () => {
  const [sessionData, setSessionData] = useState<IListSession[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const {
    mutate: getSessions,
    data,
    isLoading: loading,
  } = useMutation(sessionApi.useSessionApi);
  useEffect(() => {
    getSessions(
      {},
      {
        onSuccess: ({data}) => {
          setSessionData(data?.results);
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
    getSessions({
      limit: limit,
      offset: offset,
    },
    {
      onSuccess: ({data}) => {
        setSessionData(data?.results);
      },
    });
    setPage(newPage);
  };
  return (
    <Box>
      <ZionBaseCard title="Sessions">
        <FilterSection/>
        <TableSection listSession={sessionData}/>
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

export default Sessions;
