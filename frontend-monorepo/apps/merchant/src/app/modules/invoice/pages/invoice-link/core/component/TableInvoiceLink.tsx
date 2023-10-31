import {TableList} from '@new-zion/theme-ui';
import {headerTable} from '@merchant/app/modules/invoice/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {ITableInvoice} from '@merchant/app/modules/invoice/core/model';
import {FC} from 'react';

export interface ITableInvoiceLink {
  invoiceList: ITableInvoice[],
  setIsOpen: (event: boolean) => void,
  setInformationModal: (row: ITableInvoice) => void
}

export const TableInvoiceLink:FC<ITableInvoiceLink> = ({ invoiceList, setIsOpen, setInformationModal }) => {
  return (
    <TableList headerCells={headerTable}>
      {invoiceList.map((row) => (
        <TableRow key={row.reference}>
          <TableCell>{row.reference}</TableCell>
          <TableCell align="center">{row.orderId}</TableCell>
          <TableCell align="center">{row.standardAmount} ({row.currencyName})</TableCell>
          <TableCell align="center">{row.invoiceLink}</TableCell>
          <TableCell align="center">{row.createdAt}</TableCell>
          <TableCell
            align="center"
            onClick={() => {
              setIsOpen(true);
              setInformationModal(row);
            }}
          >
            <SvgIcon sx={{ width: '20 px', height: '20px' }}>
              <EyeIcon />
            </SvgIcon>
          </TableCell>
        </TableRow>
      ))}
    </TableList>
  )
}

export default TableInvoiceLink;
