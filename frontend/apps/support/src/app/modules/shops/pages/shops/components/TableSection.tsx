import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList, ActionsTable } from '@new-zion/theme-ui';
import { headerTable, headerTableMobile } from '../../../core/constant';
import { IShopsList } from '../../../core/model';
import moment from 'moment';
import { colorStatus } from '@support/core/constant/color';
import Typography from '@mui/material/Typography';
import TooltipDate from '@support/core/components/tooltip';

export type List = {
  listShops?: IShopsList[];
};

const TableSection: FC<List> = ({ listShops }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    if (isMobile) {
      return headerTableMobile;
    }
    return headerTable;
  };

  const generateActions = (id: string) => {
    return [
      {
        label: 'Details',
        link: '/shops/' + id,
      },
      {
        label: 'API Keys',
        link: '/shops/api-keys/' + id,
      },
      {
        label: 'Create IP',
        link: '/shops/create-ips/' + id,
      },
      {
        label: 'IPs',
        link: '/ips?shop=' + id,
      },
      {
        label: 'Create Wallet',
        link: '/shops/create-wallet/' + id,
      },
      {
        label: 'Wallets',
        link: '/wallets?shop=' + id,
      },
      {
        label: 'Payments',
        link: '/transactions/payments?shop=' + id,
      },
      {
        label: 'Withdrawals',
        link: '/transactions/withdrawals?shop=' + id,
      },
      {
        label: 'Conversions',
        link: '/transactions?shop=' + id,
      },
      {
        label: 'Blockchain Transactions',
        link: '/blockchain-transactions?shop=' + id,
      },
    ];
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listShops ? (
        listShops.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.name)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.owner_email)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.balance)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              <Typography
                variant="xxSmallMedium"
                color={
                  colorStatus[item.active ? 'active' : 'inactive'.toLowerCase()]
                }
              >
                {item.active ? 'active' : 'inactive'}
              </Typography>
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
              <ActionsTable list={generateActions(item.id)} />
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
};

export default TableSection;
