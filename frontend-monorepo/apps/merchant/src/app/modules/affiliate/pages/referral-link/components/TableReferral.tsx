import React, {FC} from 'react';
import {TableList} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {headerTableSecurity} from '../core/constant';
import {IReferralTableRow} from '../core/model/index';

export interface ITableReferral {
  setOpenAction: (e: boolean) => void,
  tableList: IReferralTableRow[],
}

const TableReferral:FC<ITableReferral> = ({ setOpenAction, tableList }) => {
  return (
    <TableList headerCells={headerTableSecurity}>
      {tableList.map((row) => (
        <TableRow key={row.name}>
          <TableCell align="center">
            {row.name}
          </TableCell>
          <TableCell align="center">{row.page}</TableCell>
          <TableCell align="center">{row.link}</TableCell>
          <TableCell align="center">{row.earnings}</TableCell>
          <TableCell align="center" onClick={() => setOpenAction(true)}>
            <SvgIcon sx={{ width: '20 px', height: '20px' }}>
              <EyeIcon />
            </SvgIcon>
          </TableCell>
        </TableRow>
      ))}
    </TableList>
  )
}

export default TableReferral;
