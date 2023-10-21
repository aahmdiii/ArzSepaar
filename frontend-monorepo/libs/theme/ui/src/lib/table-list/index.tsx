import React, { FC } from 'react';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import HeaderListTable from './HeaderList';
import { ITable } from './model';

const   TableList: FC<ITable> = ({ headerCells, children }) => {
  return (
    <TableContainer>
      <Table>
        <HeaderListTable headerCells={headerCells} />
        <TableBody>{children}</TableBody>
      </Table>
    </TableContainer>
  );
};

export default TableList;
