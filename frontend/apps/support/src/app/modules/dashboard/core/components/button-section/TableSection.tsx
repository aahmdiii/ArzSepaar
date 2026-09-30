import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-arzsepaar/theme-ui';
import moment from 'moment';
import Box from '@mui/material/Box';
import { IListShop } from '@support/app/modules/dashboard/core/model';
import { headerTable } from '@support/app/modules/dashboard/core/constant';

type TableProps = {
  listShops: IListShop[] | undefined;
};

const TableSection: FC<TableProps> = ({ listShops }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };

  const dataTableLabel = () => {
    return headerTable;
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
              {validateString(item.balance)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.active ? 'Active' : 'Inactive'}
            </TableCell>
            <TableCell align="center" size="small">
              <Box>
                {moment(new Date(item.created_at).toISOString()).format(
                  'D MMM YYYY, hh:mma'
                )}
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
