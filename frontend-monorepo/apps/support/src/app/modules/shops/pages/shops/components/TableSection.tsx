import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList, ActionsTable} from '@new-zion/theme-ui';
import {headerTable, moreList} from '../../../core/constant';
import {IShopsList} from '../../../core/model';
import moment from 'moment';
import Box from '@mui/material/Box';

export type List = {
  listShops?: IShopsList[],
}

const TableSection: FC<List> = ({listShops}) => {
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
              {validateString(item.owner_email)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.active ? 'active' : 'Inactive'}
            </TableCell>
            <TableCell align="center" size="small">
              <Box>
                {moment.utc(new Date(item.created_at).toISOString()).format('D MMM YYYY, hh:mma')}
              </Box>
            </TableCell>
            <TableCell align="center" size="small">
              <ActionsTable list={moreList} id={item.id}/>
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
};

export default TableSection;
