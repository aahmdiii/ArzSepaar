import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {headerTable, headerTableMobile, moreList} from '../constant';
import {ICurrencies} from '../model';
import {ActionsTable} from '@new-zion/theme-ui';

type ListCurrencies = {
  listCurrencies?: ICurrencies[],
}

const TableSection: FC<ListCurrencies> = ({listCurrencies}) => {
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
      {listCurrencies ? (
        listCurrencies.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.name)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.network)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.price)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.fee}
            </TableCell>
            <TableCell align="center" size="small">
              {item.disable ? 'enabled' : 'disable'}
            </TableCell>
            <TableCell align="center" size="small">
              <ActionsTable list={moreList} id={item.id}/>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={6}/>
      )}
    </TableList>
  );
};

export default TableSection;
