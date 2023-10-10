import React, { FC } from 'react';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import HeaderListTable from './HeaderList';
import { ITable } from './model';

const TableList: FC<ITable> = ({ headerListLabel, children }) => {
  return (
    <TableContainer>
      <Table>
        <HeaderListTable headLabel={headerListLabel} />
        <TableBody>{children}</TableBody>
      </Table>
    </TableContainer>
  );
};

export default TableList;
