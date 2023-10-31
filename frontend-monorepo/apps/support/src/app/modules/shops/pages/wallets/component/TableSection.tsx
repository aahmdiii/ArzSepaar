import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {headerTableWallet} from '../../../core/constant';
import {IListWallet} from '../../../core/model';
import moment from 'moment/moment';
import Box from '@mui/material/Box';

type WalletProps = {
  listWallet?: IListWallet[],
};

const TableSection: FC<WalletProps> = ({listWallet}) => {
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
        listWallet.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.address)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.status}
            </TableCell>
            <TableCell align="center" size="small">
              <Box>
                {moment.utc(new Date(item.created_at).toISOString()).format('D MMM YYYY, hh:mma')}
              </Box>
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

export default TableSection;
