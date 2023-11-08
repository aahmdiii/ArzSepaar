import React, {useEffect, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import FilterSection from '../core/components/FilterSection';
import TableSection from '../core/components/Table';
import {useMutation} from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import {sessionApi} from '../core/service';
import {IListSession, IFilterSession} from '../core/model';

const Sessions = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const user = urlParams.get('user');
  const [inputValues, setInputValues] = useState({
    ip_address__icontains: '',
    user: user,
  });
  const [sessionData, setSessionData] = useState<IListSession[] | undefined>();
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const {
    mutate: getSessions,
    data,
    isLoading: loading,
  } = useMutation(sessionApi.useSessionApi);

  const sessionFilter = (
    {
      limit,
      offset,
      ipAddress,
      user,
    }: IFilterSession
  ) => {
    getSessions(
      {limit, offset, ip_address__icontains: ipAddress, user: user}, {
        onSuccess: ({data}) => {
          setSessionData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        }
      }
    );
  }

  useEffect(() => {
    getSessions({limit: 10, offset: 0}, {
      onSuccess: ({data}) => {
        setSessionData(data?.results);
        if (data) {
          setPageCount(Math.ceil(data.count / 10));
          setTotalCount(data.count);
        }
      }
    });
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
  const updateIpAddress = (value: { ip_address__icontains: string, user: string | null }) => {
    setInputValues({
      ip_address__icontains: value.ip_address__icontains,
      user: value.user,
    });
  };

  const filterApply = (
    ipAddress: string,
    user: string | null,
  ) => {
    sessionFilter(
      {
        limit: 10,
        offset: 0,
        ipAddress,
        user,
      }
    );
  };

  useEffect(() => {
    filterApply('', user);
  }, [user]);

  const closeFilter = () => {
    setInputValues({
      ip_address__icontains: '',
      user: '',
    })
    filterApply('', '');
  };
  return (
    <Box>
      <ZionBaseCard title="Sessions">
        <FilterSection
          setInputValues={updateIpAddress}
          inputValues={inputValues}
          apply={() => filterApply(
            inputValues.ip_address__icontains,
            inputValues.user,
          )}
          isLoading={loading}
          closeFilter={() => {
            closeFilter();
          }}
          totalCount={totalCount}
        />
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
