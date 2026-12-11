import React, { FC } from 'react';
import { TableList, TableRowsLoader } from '@new-arzsepaar/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { headerListMassWithdrawal } from '../../../core/constant';
import { IWithdrawalInfoTable } from '../../../core/model';
import {
  colorStatus,
} from '@merchant/app/modules/transactions/core/constant';
import Typography from '@mui/material/Typography';
import {Separator} from '@new-arzsepaar/theme-ui';

type ListProps = {
  listWithdrawal?: IWithdrawalInfoTable[];
};

const WithdrawalTableModal: FC<ListProps> = ({ listWithdrawal }) => {
  return (
    <TableList headerCells={headerListMassWithdrawal}>
      {listWithdrawal ? (
        listWithdrawal?.map((row) => (
          <TableRow key={row.reference} sx={{ padding: '10px !important' }}>
            <TableCell align="center" sx={{ padding: '10px !important' }}>
              {row.reference}
            </TableCell>
            <TableCell align="center" sx={{ padding: '10px !important' }}>
              {row.currency}
            </TableCell>
            <TableCell align="center" sx={{ padding: '10px !important' }}>
              <Typography
                variant="xxSmallMedium"
                color={colorStatus[row.status.toLowerCase()]}
              >
                {row.status}
              </Typography>
            </TableCell>
            <TableCell align="center" sx={{ padding: '10px !important' }}>
              {Separator(row.amount)}
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRowsLoader rowsNum={10} column={3} />
      )}
    </TableList>
  );
};

export default WithdrawalTableModal;
