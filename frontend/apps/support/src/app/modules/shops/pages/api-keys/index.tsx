import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import TableSection from './component/TableSection';
import { Back } from '@new-arzsepaar/theme-ui';
import { useMutation } from '@tanstack/react-query';
import { shopsApi } from '../../core/service';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import React, { useEffect, useState } from 'react';
import { IListAPIKey } from '../../core/model';
import Stack from '@mui/material/Stack';
import Pagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const APIKeys = () => {
  const location = useLocation();
  const id = location.pathname.split('/')[3];
  const [pageCount, setPageCount] = useState<number>();
  const [page, setPage] = useState(1);

  const {
    mutate: GetApiKey,
    data,
    isLoading: loading,
  } = useMutation(shopsApi.useApiKeys);
  const [apiKeysData, setApiKeysData] = useState<IListAPIKey[] | undefined>();
  useEffect(() => {
    GetApiKey(
      {
        id: id,
        params: {
          limit: 10,
          offset: 0,
        },
      },
      {
        onSuccess: ({ data }) => {
          setApiKeysData(data?.results);
          if (data) {
            setPageCount(Math.ceil(data.count / 10));
          }
        },
      }
    );
  }, []);

  const { mutate: postApiKey, isLoading: generateLoading } = useMutation(
    shopsApi.usePostApiKey
  );
  const generateAoiKey = () => {
    postApiKey(
      { id },
      {
        onSuccess: ({ data }) => {
          toast.success('created API Key ');
          GetApiKey(
            {
              id: id,
              params: {
                limit: 10,
                offset: 0,
              },
            },
            {
              onSuccess: ({ data }) => {
                setApiKeysData(data?.results);
                if (data) {
                  setPageCount(Math.ceil(data.count / 10));
                }
              },
            }
          );
        },
      }
    );
  };

  const handleChangePage = (
    event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    GetApiKey(
      {
        id: id,
        params: {
          limit: limit,
          offset: offset,
        },
      },
      {
        onSuccess: ({ data }) => {
          setApiKeysData(data?.results);
        },
      }
    );
    setPage(newPage);
  };
  return (
    <Box>
      <Back link={-1} />
      <Divider sx={{ marginBottom: '20px' }} />
      <ArzSepaarBaseCard
        title="API Key"
        labelButton="Genrate API Key"
        callBack={() => generateAoiKey()}
        isLoading={generateLoading}
      >
        <TableSection listAPIKey={apiKeysData} />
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

export default APIKeys;
