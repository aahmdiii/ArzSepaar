import {TableList} from '@new-zion/theme-ui';
import {headerTable} from '@merchant/app/modules/invoice/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {IInvoiceListDto} from '@merchant/app/modules/invoice/core/model';
import {FC, useCallback} from 'react';
import moment from 'moment';
import {toast} from 'react-toastify';
import Typography from '@mui/material/Typography';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg'

export interface ITableInvoiceLink {
  invoiceList: IInvoiceListDto[],
  setIsOpen: (event: boolean) => void,
  setInformationModal: (row: IInvoiceListDto) => void
}

export const TableInvoiceLink:FC<ITableInvoiceLink> = ({ invoiceList, setIsOpen, setInformationModal }) => {

  const copyToClipboard = useCallback(
    (text:string) => {
      toast.success('Copy to clipboard')
      navigator.clipboard.writeText(text);
    },
    [],
  );

  return (
    <TableList headerCells={headerTable}>
      {invoiceList.map((row) => (
        <TableRow key={row.reference}>
          <TableCell>{row.reference}</TableCell>
          <TableCell align="center">{row.order_id}</TableCell>
          <TableCell align="center">{row.standard_amount} ({row.currency_name})</TableCell>
          <TableCell align="center" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Typography
              sx={{ cursor: 'pointer' }}
              onClick={() => copyToClipboard(import.meta.env.VITE_APP_CHECKOUT + row.id + '/')}
            >
              {(import.meta.env.VITE_APP_CHECKOUT + row.id).substring(0, 30)}.....
            </Typography>
            <SvgIcon width='20px' sx={{ height: '20px', opacity: 0.6 }}>
              <CopyIcon />
            </SvgIcon>
          </TableCell>
          <TableCell align="center">{moment(row.created_at).format('DD MMM YYYY hh:mm a')}</TableCell>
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
