import React, {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import {IHeader, IHeaderCell} from './model';
import {useTranslation} from 'react-i18next';

const HeaderListTable: FC<IHeader> = ({ headerCells }) => {
  const {t} = useTranslation();
  return (
    <TableHead>
      <TableRow>
        {headerCells.map((headerCell: IHeaderCell) => (
          <TableCell key={headerCell.id} align={headerCell.textAlign as 'center' | 'left' | 'right' | 'justify' | 'inherit' | undefined}>
            {t(headerCell.label)}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
};

export default HeaderListTable;
