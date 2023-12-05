import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList, ActionsTable } from '@new-zion/theme-ui';
import { IListTransaction } from '../../core/model';
import { headerTable, headerTableMobile } from '../../core/constant';
import moment from 'moment/moment';
import Box from '@mui/material/Box';

type TransactionProps = {
  list?: IListTransaction[];
};
const TableSection: FC<TransactionProps> = ({ list }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateText = (text: string | number | undefined) => {
    if (typeof text === 'string' || typeof text === 'number') {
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
        link: '/blockchain-transactions/' + id,
      },
    ];
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {list ? (
        list.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateText(item.currency)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateText(item.amount)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateText(item.fee)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateText(item.type)}
            </TableCell>
            <TableCell align="center" size="small">
              <Box>
                {moment(new Date(item.created_at).toISOString()).format(
                  'D MMM YYYY, hh:mma'
                )}
              </Box>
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
