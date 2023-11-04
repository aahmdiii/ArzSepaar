import React, {FC, useState} from 'react';
import {TableList, ZionModal} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import {paymentsListHeaderTable, transactionsPaymentsListItems} from '@merchant/app/modules/transactions/core/constant';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';


const TablePayments:FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [information, setInformationModal] = useState({});
  return (
    <>
      <TableList headerCells={paymentsListHeaderTable}>
        {transactionsPaymentsListItems.map((row,index) => (
          <TableRow key={index}>
            <TableCell align="center">
              {row.reference__icontains}
            </TableCell>
            <TableCell align="center">{row.paymentAmount}</TableCell>
            <TableCell align="center">{row.receiveAmount}</TableCell>
            <TableCell align="center">{row.outcomeAmount}</TableCell>
            <TableCell align="center">{row.status}</TableCell>
            <TableCell align="center">{row.createdAt}</TableCell>
            <TableCell align="center" onClick={() => {
              setIsOpen(true);
              setInformationModal(row)
            }}>
              <SvgIcon sx={{ width: '20 px', height: '20px' }}>
                <EyeIcon />
              </SvgIcon>
            </TableCell>
          </TableRow>
        ))}
      </TableList>
      <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} >
        <span>Qerty</span>
      </ZionModal>
    </>
  )
}

export default TablePayments;
