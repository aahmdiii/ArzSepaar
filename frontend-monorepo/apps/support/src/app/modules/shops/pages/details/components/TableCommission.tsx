import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {IListCommission} from '../../../core/model';
import {headerTableCommission} from '../../../core/constant';

const TableCommission: FC<IListCommission> = ({list}) => {

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableCommission;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {list ? (
        list.map((item: any) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.a)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.b)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.c)}
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={3}/>
      )}
    </TableList>
  );
}

export default TableCommission;
