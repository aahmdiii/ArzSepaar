import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {headerTableIPs} from '../../../core/constant';
import {IListIPs} from '../../../core/model';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import moment from 'moment';

type Ips = {
  listIPs?: IListIPs[],
}
const TableSection: FC<Ips> = ({listIPs}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableIPs;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listIPs ? (
        listIPs.map((item) => (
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
            <TableCell align="center" size="small">
              <Box>
                <Button variant="text" size="small">
                  <Typography variant="xxSmallSemiBold">
                    Accept
                  </Typography>
                </Button>
                <Button variant="text" size="small">
                  <Typography
                    variant="xxSmallSemiBold"
                    color={(theme) => theme.palette.error.main}
                  >
                    Reject
                  </Typography>
                </Button>
              </Box>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={4}/>
      )}
    </TableList>
  );
}

export default TableSection;
