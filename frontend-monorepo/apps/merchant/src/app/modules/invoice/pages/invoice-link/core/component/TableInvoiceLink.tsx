import { TableList, TableRowsLoader } from '@new-zion/theme-ui';
import {
  headerInvoiceTableTable,
  headerInvoiceTableTableMobile,
} from '@merchant/app/modules/invoice/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import { ITableInvoiceLink } from '@merchant/app/modules/invoice/core/model';
import React, { FC, useCallback } from 'react';
import moment from 'moment';
import { toast } from 'react-toastify';
import Typography from '@mui/material/Typography';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';

export const TableInvoiceLink: FC<ITableInvoiceLink> = ({
  invoiceList,
  setIsOpen,
  setInformationModal,
  isLoading,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);

  const dataHeaderInvoiceTable = () => {
    if (isMobile) {
      return headerInvoiceTableTableMobile;
    }
    return headerInvoiceTableTable;
  };

  const validateString = (text: string | undefined | number | null) => {
    if (typeof text === 'string' || typeof text === 'number') {
      return text;
    }
    return '-';
  };

  return (
    <TableList headerCells={dataHeaderInvoiceTable()}>
      {!isLoading ? (
        invoiceList.map((row) => (
          <TableRow key={row.reference}>
            <TableCell>{row.reference}</TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(row.order_id)}
            </TableCell>
            <TableCell align="center">
              {row.amount} ({row.currency})
            </TableCell>
            <TableCell
              align="center"
              sx={{
                display: isMobile ? 'none' : 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Box
                display="flex"
                onClick={() =>
                  copyToClipboard(
                    import.meta.env.VITE_CHECKOUT + 'invoice/' + row.id + '/'
                  )
                }
              >
                <Typography
                  sx={{
                    cursor: 'pointer',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    minWidth: '87px',
                    maxWidth: '200px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {import.meta.env.VITE_CHECKOUT + 'invoice/' + row.id}
                </Typography>
                <SvgIcon width="20px" sx={{ height: '20px', opacity: 0.6 }}>
                  <CopyIcon />
                </SvgIcon>
              </Box>
            </TableCell>
            <TableCell align="center">
              {moment(row.created_at).format('DD MMM YYYY hh:mm a')}
            </TableCell>
            <TableCell
              align="center"
              onClick={() => {
                setIsOpen(true);
                setInformationModal(row);
              }}
            >
              <SvgIcon sx={{ width: '20 px', height: '20px', opacity: '0.6' }}>
                <EyeIcon />
              </SvgIcon>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
};

export default TableInvoiceLink;
