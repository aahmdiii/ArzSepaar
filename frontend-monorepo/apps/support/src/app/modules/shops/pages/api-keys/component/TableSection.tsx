import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {headerTableAPIKey} from '../../../core/constant';
import {IListAPIKey} from '../../../core/model';
import Box from '@mui/material/Box';
import moment from 'moment';

type ApiKeysProps = {
  listAPIKey?: IListAPIKey[],
}
const TableSection: FC<ApiKeysProps> = ({listAPIKey}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableAPIKey;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listAPIKey ? (
        listAPIKey.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.key)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.user_email)}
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
