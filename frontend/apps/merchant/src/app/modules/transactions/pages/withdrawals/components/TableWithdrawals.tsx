import React, { FC } from 'react';
import { TableList, TableRowsLoader } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {
  colorStatus,
  conversionsListHeaderTable,
  conversionsListHeaderTableMobile,
  iconStatus,
} from '@merchant/app/modules/transactions/core/constant';
import Typography from '@mui/material/Typography';
import { IWithdrawalsProps } from '@merchant/app/modules/transactions/core/model';
import moment from 'moment';
import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';

const TableWithdrawals: FC<IWithdrawalsProps> = ({
  withdrawals,
  isLoading,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const isDesktopMini = useMediaQuery(theme.breakpoints.down('xl'));
  const dataHeaderWithdrawalsTable = () => {
    if (isMobile && isDesktopMini) {
      return conversionsListHeaderTableMobile;
    }
    return conversionsListHeaderTable;
  };
  return (
    <TableList headerCells={dataHeaderWithdrawalsTable()}>
      {!isLoading ? (
        <>
          {withdrawals.map((row, index) => (
            <TableRow key={index}>
              <TableCell
                align="center"
                sx={{ display: isMobile ? 'none' : 'table-cell' }}
              >
                {row.reference}
              </TableCell>
              <TableCell align="center">
                {row.amount} &nbsp;({row.currency})
              </TableCell>
              <TableCell
                align="center"
                sx={{ display: isMobile ? 'none' : 'table-cell' }}
              >
                {row.address}
              </TableCell>
              <TableCell align="center">
                {moment(row.created_at).format('DD MMM YYYY, hh:mm a')}
              </TableCell>
              <TableCell
                align="center"
                sx={{ display: isMobile ? 'none' : 'table-cell' }}
              >
                {moment(row.modified_at).format('DD MMM YYYY, hh:mm a')}
              </TableCell>
              <TableCell align="center">
                <Typography
                  variant="xxSmallMedium"
                  color={colorStatus[row.status.toLowerCase()]}
                >
                  {isMobile ? (
                    <img
                      src={iconStatus[row.status.toLowerCase()]}
                      alt=""
                      width="18px"
                      height="18px"
                    />
                  ) : (
                    row.status
                  )}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </>
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
};

export default TableWithdrawals;
