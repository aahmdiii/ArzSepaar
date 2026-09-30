import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-arzsepaar/theme-ui';
import { headerTableIPs } from '../constant';
import { IListIPs } from '../model';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import moment from 'moment';
import { useMutation } from '@tanstack/react-query';
import { ipsApi } from '../service';
import { toast } from 'react-toastify';
import {colorStatus} from '@support/core/constant/color';
import TooltipDate from '@support/core/components/tooltip';

type Ips = {
  listIPs?: IListIPs[];
  setIpsData: (data: IListIPs[] | undefined) => void;
};

const TableSection: FC<Ips> = ({ listIPs, setIpsData }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableIPs;
  };

  const { mutate: postAccept } = useMutation(ipsApi.useAccept);
  const { mutate: postReject } = useMutation(ipsApi.useReject);
  const { mutate: getIps } = useMutation(ipsApi.useIpApi);

  const accept = (id: string | number) => {
    postAccept(
      { id },
      {
        onSuccess: ({ data }) => {
          toast.success('Approve IP successfully');
          getIps(
            { limit: 10, offset: 0 },
            {
              onSuccess: ({ data }) => {
                setIpsData(data?.results);
              },
            }
          );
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
          getIps(
            { limit: 10, offset: 0 },
            {
              onSuccess: ({ data }) => {
                setIpsData(data?.results);
              },
            }
          );
        },
      }
    );
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listIPs ? (
        listIPs?.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.address)}
            </TableCell>
            <TableCell align="center" size="small">
              <Typography
                variant="xxSmallMedium"
                color={colorStatus[item.status.toLowerCase()]}
              >
                {item.status}
              </Typography>
            </TableCell>
            <TableCell align="center" size="small">
              {item.shop_name} ({item.owner_email})
            </TableCell>
            <TableCell align="center" size="small">
              <TooltipDate
                tooltipText={item.created_at}
                mainText={moment(new Date(item.created_at).toISOString()).format(
                  'D MMM YYYY, hh:mma'
                )}
              />
            </TableCell>
            <TableCell align="center" size="small">
              <Box>
                <Button
                  variant="text"
                  size="small"
                  onClick={() => accept(item.id)}
                >
                  <Typography variant="xxSmallSemiBold">Approve</Typography>
                </Button>
                <Button
                  variant="text"
                  size="small"
                  onClick={() => reject(item.id)}
                  sx={{ marginLeft: '5px' }}
                >
                  <Typography
                    variant="xxSmallSemiBold"
                    color={(theme) => theme.palette.error.main}
                  >
                    Disapprove
                  </Typography>
                </Button>
              </Box>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={5} />
      )}
    </TableList>
  );
};

export default TableSection;
