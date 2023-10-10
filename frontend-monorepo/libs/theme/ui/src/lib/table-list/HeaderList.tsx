import React, {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import {IHeader, IHeadCell} from './model';

const HeaderListTable: FC<IHeader> = ({ headLabel }) => {
  return (
    <TableHead>
      <TableRow>
        {headLabel.map((headCell: IHeadCell) => (
          <TableCell key={headCell.id} align={headCell.textAlign}>
            {headCell.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
};

export default HeaderListTable;
