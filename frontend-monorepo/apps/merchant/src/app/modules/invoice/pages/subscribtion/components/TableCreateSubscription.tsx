import React, {FC} from 'react';
import {dataHeaderTableCreateSubscription} from '@merchant/app/modules/invoice/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {TableList} from '@new-zion/theme-ui';
import {IReadExcelOfSubscription} from '@merchant/app/modules/invoice/core/model';

export interface ITableCreateSubscription {
  cvsList: IReadExcelOfSubscription[]
}

const TableCreateSubscription:FC<ITableCreateSubscription> = ({ cvsList }) => {
  return (
    <TableList headerCells={dataHeaderTableCreateSubscription}>
      { cvsList.length > 0 && (
        <>
          {cvsList.map((row) => (
            <TableRow>
              <TableCell align="left" width='15%'>{row.email}</TableCell>
            </TableRow>
          ))}
        </>
      )}
    </TableList>
  )
}

export default TableCreateSubscription;
