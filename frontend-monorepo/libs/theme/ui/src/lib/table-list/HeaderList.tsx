import React, {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import {IHeader, IHeaderCell} from './model';

const HeaderListTable: FC<IHeader> = ({ headerCells }) => {
  return (
    <TableHead>
      <TableRow>
        {headerCells.map((headerCell: IHeaderCell) => (
          <TableCell key={headerCell.id} align={headerCell.textAlign as 'center' | 'left' | 'right' | 'justify' | 'inherit' | undefined}>
            {headerCell.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
};

export default HeaderListTable;
