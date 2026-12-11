import {incomeListHeaderTable} from '@merchant/app/modules/affiliate/pages/dashboard/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {Separator, TableList, TableRowsLoader} from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import moment from 'moment/moment';
import Typography from '@mui/material/Typography';
import React, {FC} from 'react';
import {IIncomes} from '@merchant/app/modules/affiliate/core/model';

type TableProps = {
  incomesData?: IIncomes[];
}

const TableSection: FC<TableProps> = ({incomesData}) => {
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  return (
    <TableList headerCells={incomeListHeaderTable}>
      {incomesData ? (
        incomesData?.map((row) => (
          <TableRow key={row.id}>
            <TableCell align="center">
              {validateString(row.reference)}
            </TableCell>
            <TableCell align="center">{Separator(row.estimated_amount)}</TableCell>
            <TableCell align="center">
              <Box>
                {moment
                  .utc(new Date(row.created_at).toISOString())
                  .format('D MMM YYYY, hh:mma')}
              </Box>
            </TableCell>
            <TableCell align="center">
              <Typography variant="xxSmallMedium">
                {validateString(row.email)}
              </Typography>
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRowsLoader rowsNum={10} column={4} />
      )}
    </TableList>
  );
}

export default TableSection;
