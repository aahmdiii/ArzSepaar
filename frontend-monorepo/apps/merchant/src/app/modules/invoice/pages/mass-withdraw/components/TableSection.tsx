import React, {FC} from 'react';
import {TableList, TableRowsLoader} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {headerMassWithdrawalTableTable} from '../../../core/constant';
import {IMassWithdrawal} from '../../../core/model';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';

type ListMassWithdrawal = {
  massWithdrawalList: IMassWithdrawal[],
  setIsOpen: (event: boolean) => void,
  setInformationModal: (row: IMassWithdrawal) => void,
  isLoading: boolean,
}
const TableSection: FC<ListMassWithdrawal> = ({massWithdrawalList, setIsOpen, setInformationModal, isLoading}) => {
  let total = 0;
  massWithdrawalList.forEach((e: IMassWithdrawal) => {
    e.withdrawals.forEach((item: {
      amount: string
    }) => {
      total += Number(item.amount);
    });
  });

  let users = 0;
  massWithdrawalList.forEach((e: IMassWithdrawal) => {
    e.withdrawals.forEach(() => {
      users += 1;
    });
  });

  return (
    <TableList headerCells={headerMassWithdrawalTableTable}>
      {!isLoading ? (
        massWithdrawalList.map((row) => (
          <TableRow key={row.id}>
            <TableCell align="center">{row.reference}</TableCell>
            <TableCell align="center">
              {total}
            </TableCell>
            <TableCell align="center">
              {users}
            </TableCell>
            <TableCell
              align="center"
              onClick={() => {
                setIsOpen(true);
                setInformationModal(row);
              }}
            >
              <SvgIcon sx={{width: '20 px', height: '20px', opacity: '0.6'}}>
                <EyeIcon/>
              </SvgIcon>
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRowsLoader rowsNum={10} column={4}/>
      )}
    </TableList>
  )
}

export default TableSection;
