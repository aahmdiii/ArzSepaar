import React, { useEffect, useState } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import FilterSection from '../core/components/FilterSection';
import TableSection from '../core/components/Table';
import { useMutation } from '@tanstack/react-query';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import { sessionApi } from '../core/service';
import { IListSession, IFilterSession } from '../core/model';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

const Sessions = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const user = urlParams.get('user');
  const [inputValues, setInputValues] = useState({
    ip_address__icontains: '',
    user: user,
    created_at__gt: '',
    created_at__lt: '',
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

  const sessionFilter = ({
    limit,
    offset,
    ipAddress,
    user,
    createdAtLt,
    createdAtGt,
  }: IFilterSession) => {
    getSessions(
      {
        limit,
        offset,
        ip_address__icontains: ipAddress,
        user: user,
        created_at__lt: createdAtLt,
        created_at__gt: createdAtGt,
      },
      {
        onSuccess: ({ data }) => {
          setSessionData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
            setTotalCount(data.count);
          }
        },
      }
    );
  };

  useEffect(() => {
    getSessions(
      { limit: 10, offset: 0 },
      {
        onSuccess: ({ data }) => {
          setSessionData(data?.results);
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
    getSessions(
      {
        limit: limit,
        offset: offset,
        ip_address__icontains: inputValues.ip_address__icontains,
        user: inputValues.user,
        created_at__lt: inputValues.created_at__lt,
        created_at__gt: inputValues.created_at__gt,
      },
      {
        onSuccess: ({ data }) => {
          setSessionData(data?.results);
        },
      }
    );
    setPage(newPage);
  };
  const updateIpAddress = (value: {
    ip_address__icontains: string;
    user: string | null;
    created_at__lt: string;
    created_at__gt: string;
  }) => {
    setInputValues({
      ip_address__icontains: value.ip_address__icontains,
      user: value.user,
      created_at__lt: value.created_at__lt,
      created_at__gt: value.created_at__gt,
    });
  };

  const filterApply = (
    ipAddress: string,
    user: string | null,
    createdAtLt: string,
    createdAtGt: string
  ) => {
    sessionFilter({
      limit: 10,
      offset: 0,
      ipAddress,
      user,
      createdAtLt,
      createdAtGt,
    });
  };

  useEffect(() => {
    filterApply('', user, '', '');
  }, [user]);

  const [datePickerState, setDatePickerState] = useState<string[]>([]);

  const closeFilter = () => {
    setDatePickerState([]);
    setInputValues({
      ip_address__icontains: '',
      user: '',
      created_at__lt: '',
      created_at__gt: '',
    });
    filterApply('', '', '', '');
  };
  return (
    <Box>
      <ZionBaseCard title="Sessions">
        <FilterSection
          setInputValues={updateIpAddress}
          inputValues={inputValues}
          apply={() =>
            filterApply(
              inputValues.ip_address__icontains,
              inputValues.user,
              inputValues.created_at__lt,
              inputValues.created_at__gt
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
        <TableSection listSession={sessionData} />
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

export default Sessions;
