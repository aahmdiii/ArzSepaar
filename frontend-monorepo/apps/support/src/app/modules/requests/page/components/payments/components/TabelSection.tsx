import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList, ActionsTable } from '@new-zion/theme-ui';
import {
  headerTablePayment,
  headerTableMobilePayment,
} from '../../../../core/constant';
import { IListPayment } from '../../../../core/model';
import moment from 'moment/moment';
import Box from '@mui/material/Box';
import { colorStatus } from '@support/core/constant/color';
import Typography from '@mui/material/Typography';

export type PaymentProps = {
  listPayment?: IListPayment[];
};
const TableSection: FC<PaymentProps> = ({ listPayment }) => {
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
      return headerTableMobilePayment;
    }
    return headerTablePayment;
  };

  const generateActions = (id: string) => {
    return [
      {
        label: 'Details',
        link: '/transactions/payments/' + id,
      },
    ];
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listPayment ? (
        listPayment.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.amount)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(item.currency)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(item.address)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              <Box>
                {moment(new Date(item.created_at).toISOString()).format(
                  'D MMM YYYY, hh:mma'
                )}
              </Box>
            </TableCell>
            <TableCell align="center" size="small">
              <Typography
                variant="xxSmallMedium"
                color={colorStatus[item.status.toLowerCase()]}
              >
                {item.status.toLowerCase()}
              </Typography>
            </TableCell>
            <TableCell align="center" size="small">
              <ActionsTable list={generateActions(item.id)} />
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={7} />
      )}
    </TableList>
  );
};

export default TableSection;
