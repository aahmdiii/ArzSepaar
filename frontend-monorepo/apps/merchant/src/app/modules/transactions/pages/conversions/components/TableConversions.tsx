import React, {FC, useState} from 'react';
import {TableList} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {
  conversionsListHeaderTable,
  transactionsConversionsListItem
} from '@merchant/app/modules/transactions/core/constant';


const TableConversions:FC = () => {
  return (
    <TableList headerCells={conversionsListHeaderTable}>
      {transactionsConversionsListItem.map((row,index) => (
        <TableRow key={index}>
          <TableCell align="center">
            {row.reference__icontains}
          </TableCell>
          <TableCell align="center">{row.amountFrom}</TableCell>
          <TableCell align="center">{row.amountTo}</TableCell>
          <TableCell align="center">{row.createdAt}</TableCell>
          <TableCell align="center">{row.lastUpdate}</TableCell>
          <TableCell align="center">{row.status}</TableCell>
        </TableRow>
      ))}
    </TableList>
  )
}

export default TableConversions;
