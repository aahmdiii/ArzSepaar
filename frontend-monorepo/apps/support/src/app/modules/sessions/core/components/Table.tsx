import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-zion/theme-ui';
import { headerTable, headerTableMobile } from '../constant';
import { IListSession } from '../model';

const TableSection: FC<IListSession> = ({ listSession }) => {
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

  return (
    <TableList headerCells={dataTableLabel()}>
      {listSession ? (
        listSession.map((item: any, index: number) => (
          <TableRow key={index}>
            <TableCell align="center" size="small">
              {validateString(item.a)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.b)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.c)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(item.d)}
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
