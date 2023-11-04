import React, { FC } from 'react';
import { TableList } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {
  transactionsWithdrawalsListItem,
  withdrawalsListHeaderTable,
} from '@merchant/app/modules/transactions/core/constant';

const TableWithdrawals: FC = () => {
  return (
    <TableList headerCells={withdrawalsListHeaderTable}>
      {transactionsWithdrawalsListItem.map((row, index) => (
        <TableRow key={index}>
          <TableCell align="center">{row.reference__icontains}</TableCell>
          <TableCell align="center">{row.amount}</TableCell>
          <TableCell align="center">{row.address}</TableCell>
          <TableCell align="center">{row.createdAt}</TableCell>
          <TableCell align="center">{row.lastUpdate}</TableCell>
          <TableCell align="center">{row.status}</TableCell>
        </TableRow>
      ))}
    </TableList>
  );
};

export default TableWithdrawals;
