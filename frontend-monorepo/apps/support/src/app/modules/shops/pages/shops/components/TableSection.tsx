import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList, MoreMenu} from '@new-zion/theme-ui';
import {headerTable, headerTableMobile, moreList} from '@support/src/app/modules/shops/core/constant';
import {IListShops} from '@support/src/app/modules/shops/core/model';

const TableSection: FC<IListShops> = ({listShops}) => {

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
      {listShops ? (
        listShops.map((item: any) => (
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
            <TableCell align="center" size="small" sx={{display: isMobile ? 'none' : 'table-cell'}}>
              {validateString(item.d)}
            </TableCell>
            <TableCell align="center" size="small">
              <MoreMenu list={moreList}/>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={5}/>
      )}
    </TableList>
  );
}

export default TableSection;
