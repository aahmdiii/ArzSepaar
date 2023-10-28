import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-zion/theme-ui';
import { headerTable, headerTableMobile, moreList } from '../constant';
import { IListCurrencies } from '../model';
import { MoreMenu } from '@new-zion/theme-ui';

const TableSection: FC<IListCurrencies> = ({ listCurrencies }) => {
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
        listCurrencies.map((item: any, index: number) => (
          <TableRow key={index}>
            <TableCell align="center" size="small">
              {validateString(item.a)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.b)}
            </TableCell>
            <TableCell align="center" size="small">
              <MoreMenu list={moreList} id={index} />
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
