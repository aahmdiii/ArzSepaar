import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import moment from 'moment/moment';
import Button from '@mui/material/Button';
import React, { FC } from 'react';
import { GridColDef } from '@mui/x-data-grid';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { colorStatus } from '@support/core/constant/color';
import { ZionTable } from '@new-zion/theme-ui';
import {ipsApi} from '@support/app/modules/ips/core/service';
import { useMutation,useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import TooltipDate from '@support/core/components/tooltip';

type PropsIp = {
  data: any;
  goTo: (page: number) => void;
  isLoading: boolean;
}

const Table: FC<PropsIp>= ({data, goTo, isLoading}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { mutate: postAccept } = useMutation(ipsApi.useAccept);
  const { mutate: postReject } = useMutation(ipsApi.useReject);
  const queryClient = useQueryClient();
  const accept = (id: string | number) => {
    postAccept(
      { id },
      {
        onSuccess: ({ data }) => {
          toast.success('Approve IP successfully');
          queryClient.invalidateQueries(['getIP']);
        },
      }
    );
  };

  const reject = (id: string | number) => {
    postReject(
      { id },
      {
        onSuccess: ({ data }) => {
          toast.success('Disapprove IP successfully');
          queryClient.invalidateQueries(['getIP']);
        },
      }
    );
  };

  const columns: GridColDef[] = [
    {
      field: 'address',
      headerName: 'Address',
      headerClassName: 'custom-header',
      flex: 1,
      align: 'center',
      headerAlign: 'center',
    },
    {
      field: 'status',
      headerName: 'Status',
      headerAlign: 'center',
      align: 'center',
      flex: 1,
      headerClassName: 'custom-header',
      renderCell: (params: any) => {
        return (
          <Typography
            variant="xxSmallMedium"
            color={colorStatus[params.value.toLowerCase()]}
          >
            {params.value}
          </Typography>
        );
      }
    },
    !isMobile && {
      field: 'shop_name',
      headerName: 'Shop name',
      flex: 2,
      align: 'center',
      headerAlign: 'center',
      headerClassName: 'custom-header',
      valueGetter: (params: any) => `${params.row.shop_name} (${params.row.owner_email})`,
    },
    {
      field: 'created_at',
      headerName: 'Created At',
      flex: 1,
      align: 'center',
      headerAlign: 'center',
      headerClassName: 'custom-header',
      renderCell: (params: any) => (
        <Box>
          {params.value &&
            <TooltipDate
              tooltipText={params.row.created_at}
              mainText={moment(new Date(params.row.created_at).toISOString()).format(
                'D MMM YYYY, hh:mma'
              )}
            />
          }
        </Box>
      )
    },
    {
      field: 'action',
      headerName: 'Action',
      flex: 1,
      align: 'center',
      headerAlign: 'center',
      headerClassName: 'custom-header',
      renderCell: (params: any) => {
        return (
          <Box display="flex" flexWrap="wrap" justifyContent="center">
            <Button onClick={() => accept(params.row.id)} variant="text" size="small">
              <Typography variant="xxSmallSemiBold">Approve</Typography>
            </Button>
            <Button onClick={() => reject(params.row.id)} variant="text" size="small" sx={{ marginLeft: '5px' }}>
              <Typography variant="xxSmallSemiBold" color={(theme) => theme.palette.error.main}>
                Disapprove
              </Typography>
            </Button>
          </Box>
        );
      }
    }
  ].filter(Boolean) as GridColDef[];

  return <ZionTable columns={columns} data={data} goTo={goTo} isPending={isLoading} />;
};

export default Table;
