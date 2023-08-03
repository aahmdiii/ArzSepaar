import React from 'react';
import {
  TableRow, TableCell, TableHead,
} from '@mui/material';

export default function HeaderListTable({
  headLabel,
}) {
  return (
    <TableHead>
      <TableRow>
        {headLabel.map((headCell) => (
          <TableCell key={headCell.id} align={headCell.textAlign}>
            {headCell.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}
