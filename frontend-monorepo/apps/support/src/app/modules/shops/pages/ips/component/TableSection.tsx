import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {headerTableIPs} from '@support/src/app/modules/shops/core/constant';
import {IListIPs} from '@support/src/app/modules/shops/core/model';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import {ZionColor} from '@mui/material/styles/createPalette';


const TableSection: FC<IListIPs> = ({listIPs}) => {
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
        listIPs.map((item: any) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.a)}
            </TableCell>
            <TableCell align="center" size="small" >
              {validateString(item.b)}
            </TableCell>
            <TableCell align="center" size="small" >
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
        <TableRowsLoader rowsNum={10} column={3}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={3}/>
      )}
    </TableList>
  );
}

export default TableSection;
