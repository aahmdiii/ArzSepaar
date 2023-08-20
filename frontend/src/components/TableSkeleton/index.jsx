import React from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { Skeleton } from '@mui/material';

export default function TableRowsLoader({ rowsNum, column }) {
  return [...Array(rowsNum)].map(() => (
    <TableRow>
      {
        [...Array(column)].map(() => (
          <TableCell align="center">
            <Skeleton animation="wave" variant="rounded" />
          </TableCell>
        ))
      }
    </TableRow>
  ));
}
