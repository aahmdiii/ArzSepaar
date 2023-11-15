import React, {FC, useState} from 'react';
import {TableList} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {tableSubscriptionsHeader, tableSubscriptionsItem} from '../core/constant';
import ModalReadOnlySubscription
  from '@merchant/app/modules/invoice/pages/subscribtion/components/ModalReadOnlySubscription';

const TableSubscriptions: FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [information, setInformationModal] = useState({});
  return (
    <>
      <TableList headerCells={tableSubscriptionsHeader}>
        {tableSubscriptionsItem.map((row) => (
          <TableRow key={row.orderId}>
            <TableCell align="center">{row.invoiceId}</TableCell>
            <TableCell align="center">
              {row.orderId}
            </TableCell>
            <TableCell align="center">{row.description}</TableCell>
            <TableCell align="center">{row.price}</TableCell>
            <TableCell align="center">{row.users}</TableCell>
            <TableCell align="center">{row.freq}</TableCell>
            <TableCell align="center">{row.status}</TableCell>
            <TableCell align="center" onClick={() => {
              setIsOpen(true);
              setInformationModal(row)
            }}>
              <SvgIcon sx={{width: '20 px', height: '20px', opacity: '0.6'}}>
                <EyeIcon/>
              </SvgIcon>
            </TableCell>
          </TableRow>
        ))}
      </TableList>
      <ModalReadOnlySubscription isOpen={isOpen} setIsOpen={setIsOpen}/>
    </>
  )
}

export default TableSubscriptions;
