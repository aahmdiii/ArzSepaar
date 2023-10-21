import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {headerTableWallet} from '@support/src/app/modules/shops/core/constant';
import {IListWallet} from '@support/src/app/modules/shops/core/model';

const TableSection: FC<IListWallet> = ({listWallet}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableWallet;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listWallet ? (
        listWallet.map((item: any) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.a)}
            </TableCell>
            <TableCell align="center" size="small" >
              {validateString(item.b)}
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={2}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={2}/>
      )}
    </TableList>
  );
}

export default TableSection;
