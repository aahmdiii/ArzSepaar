import React from 'react';
import TableContainer from '@mui/material/TableContainer';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import HeaderListTable from './HeaderListTable';

export default function TableList({ headerListLabel, children }) {
  return (
    <TableContainer>
      <Table>
        <HeaderListTable headLabel={headerListLabel} />
        <TableBody>
          {children}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
