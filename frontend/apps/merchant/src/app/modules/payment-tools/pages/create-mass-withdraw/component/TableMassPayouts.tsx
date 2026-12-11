import React, {FC} from 'react';
import {TableList} from '@new-arzsepaar/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {ITableMassPayouts} from '@merchant/app/modules/payment-tools/core/model';
import {dataHeaderTableMassPayout} from '@merchant/app/modules/payment-tools/core/constant';

const TableMassPayouts:FC<ITableMassPayouts> = ({cvsList}) => {
  return (
    <TableList headerCells={dataHeaderTableMassPayout}>
      { cvsList.length > 0 && (
        <>
          {cvsList.map((row, index) => (
            <TableRow key={index}>
              <TableCell align="left" width='15%'>{row.currency}</TableCell>
              <TableCell align="left" width='40%'>{row.address}</TableCell>
              <TableCell align="left">{row.note}</TableCell>
              <TableCell align="right">{row.amount}</TableCell>
            </TableRow>
          ))}
        </>
      )}
    </TableList>
  );}

export default TableMassPayouts;
