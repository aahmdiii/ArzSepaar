import {
  referralTableHeader
} from '@merchant/app/modules/affiliate/pages/dashboard/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {Separator, TableList, TableRowsLoader} from '@new-arzsepaar/theme-ui';
import Typography from '@mui/material/Typography';
import React, {FC} from 'react';
import {IReferralTable} from '@merchant/app/modules/affiliate/pages/dashboard/core/model';

type TableProps = {
  referralData?: IReferralTable[];
}

const TableSection: FC<TableProps> = ({referralData}) => {
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  return (
    <TableList headerCells={referralTableHeader}>
      {referralData ? (
        referralData?.map((row) => (
          <TableRow key={row.id}>
            <TableCell align="center">{row.level}</TableCell>
            <TableCell align="center">
              {validateString(row.email)}
            </TableCell>
            <TableCell align="center">{row.transaction_count}</TableCell>
            <TableCell align="center">
              <Typography variant="xxSmallMedium">
                {Separator(row.total_amount)}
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
