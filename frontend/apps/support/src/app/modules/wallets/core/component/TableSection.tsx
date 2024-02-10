import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-zion/theme-ui';
import { headerTableWallet } from '../constant';
import { IListWallet } from '../model';
import moment from 'moment/moment';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { walletApi } from '../service';
import {colorStatus} from '@support/core/constant/color';

type WalletProps = {
  listWallet?: IListWallet[];
  setWalletsData: (data: IListWallet[] | undefined) => void;
};

const TableSection: FC<WalletProps> = ({ listWallet, setWalletsData }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableWallet;
  };

  const { mutate: postAccept } = useMutation(walletApi.useAccept);
  const { mutate: postReject } = useMutation(walletApi.useReject);
  const { mutate: getIps } = useMutation(walletApi.useWalletsApi);

  const accept = (id: string | number) => {
    postAccept(
      { id },
      {
        onSuccess: ({ data }) => {
          toast.success('Approve wallet successfully');
          getIps(
            { limit: 10, offset: 0 },
            {
              onSuccess: ({ data }) => {
                setWalletsData(data?.results);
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
          toast.success('Disapprove wallet successfully');
          getIps(
            { limit: 10, offset: 0 },
            {
              onSuccess: ({ data }) => {
                setWalletsData(data?.results);
              },
            }
          );
        },
      }
    );
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listWallet ? (
        listWallet.map((item) => (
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
              <Box>
                {moment(new Date(item.created_at).toISOString()).format(
                  'D MMM YYYY, hh:mma'
                )}
              </Box>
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
        <TableRowsLoader rowsNum={10} column={4} />
      )}
    </TableList>
  );
};

export default TableSection;
