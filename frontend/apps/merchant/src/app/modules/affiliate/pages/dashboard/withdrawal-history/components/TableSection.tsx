import {
  headerMobileTableWithdrawalHistory, headerTableWithdrawalHistory,
} from '@merchant/app/modules/affiliate/pages/dashboard/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {Separator, TableList, TableRowsLoader} from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import moment from 'moment/moment';
import React, {FC} from 'react';
import {IWithdrawalHistory} from '@merchant/app/modules/affiliate/core/model';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import {colorStatus} from '@merchant/app/modules/transactions/core/constant';
import Typography from '@mui/material/Typography';

type TableProps = {
  withdrawalData?: IWithdrawalHistory[];
}

const TableSection: FC<TableProps> = ({withdrawalData}) => {

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const dataTableLabel = () => {
    if (isMobile) {
      return headerMobileTableWithdrawalHistory;
    }
    return headerTableWithdrawalHistory;
  };
  return (
    <TableList headerCells={dataTableLabel()}>
      {withdrawalData ? (
        withdrawalData?.map((row) => (
          <TableRow key={row.id}>
            <TableCell align="center">{row.reference}</TableCell>
            <TableCell align="center">{Separator(row.amount)}</TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {row.address}
            </TableCell>
            <TableCell align="center">
              <Box>
                {moment
                  .utc(new Date(row.created_at).toISOString())
                  .format('D MMM YYYY, hh:mma')}
              </Box>
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              <Box>
                {moment
                  .utc(new Date(row.modified_at).toISOString())
                  .format('D MMM YYYY, hh:mma')}
              </Box>
            </TableCell>
            <TableCell
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
              align="center"
            >
              <Typography
                variant="xxSmallMedium"
                color={colorStatus[row.status.toLowerCase()]}
              >
                {row.status}
              </Typography>
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
}

export default TableSection;
