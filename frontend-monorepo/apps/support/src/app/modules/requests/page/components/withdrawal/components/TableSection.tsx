import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList, ActionsTable } from '@new-zion/theme-ui';
import {
  headerTableWithdrawal,
  headerTableMobileWithdrawal,
} from '../../../../core/constant';
import { IListWithdrawal } from '../../../../core/model';
import moment from 'moment/moment';
import Box from '@mui/material/Box';

export type ListWithdrawal = {
  listWithdrawal?: IListWithdrawal[];
};
const TableSection: FC<ListWithdrawal> = ({ listWithdrawal }) => {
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
      return headerTableMobileWithdrawal;
    }
    return headerTableWithdrawal;
  };

  const generateActions = (id: string) => {
    return [
      {
        label: 'Details',
        link: '/requests/withdrawals/' + id,
      },
    ];
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listWithdrawal ? (
        listWithdrawal.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.amount}
            </TableCell>
            <TableCell align="center" size="small">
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
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(item.status)}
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
