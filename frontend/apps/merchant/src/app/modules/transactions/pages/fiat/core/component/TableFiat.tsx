import { TableList, TableRowsLoader } from '@new-arzsepaar/theme-ui';
import {
  headerFiatTableTable,
  headerFiatTableTableMobile,
} from '@merchant/app/modules/payment-tools/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-arzsepaar/assets/svg/eye.svg';
import { ITableFiatLink } from '@merchant/app/modules/payment-tools/core/model';
import React, { FC, useCallback, useState, useEffect } from 'react';
import moment from 'moment-timezone';
import { toast } from 'react-toastify';
import Typography from '@mui/material/Typography';
import CopyIcon from '/assets/copyMini.svg?url';
import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import {Separator} from '@new-arzsepaar/theme-ui';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';
import { getFormattedCurrencyLabelForFiat } from 'libs/utils';

export const TableFiat: FC<ITableFiatLink> = ({
  fiatList,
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
      return headerFiatTableTableMobile;
    }
    return headerFiatTableTable;
  };

  const validateString = (text: string | undefined | number | null) => {
    if ((typeof text === 'string' && text !== '') || typeof text === 'number') {
      return text;
    }
    return '-';
  };
  const [showNewInvoice, setShowNewInvoice] = useState<{ [key: number]: any }>(
    {}
  );

  useEffect(() => {
    if (fiatList) {
      const updatedShowNewInvoice: { [key: number]: any } = {};
      fiatList.map((item, index) => {
        const newIcon = (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'left',
            }}
          >
            <Typography
              variant="xxxSmallSemiBold"
              sx={{
                color: (theme) => (theme.palette.success as ArzSepaarColor)['main'],
                backgroundColor: (theme) =>
                  (theme.palette.success as ArzSepaarColor)['50'],
                borderRadius: '4px',
                padding: '1px 4px',
              }}
            >
              New
            </Typography>
          </Box>
        );

        const date = new Date(item.created_at).toISOString();
        const firstTime = moment(date);
        const current = new Date().toISOString();
        const currentTime = moment(current);
        const diffInDays = currentTime.diff(firstTime, 'days');
        if (diffInDays > 0) {
          updatedShowNewInvoice[index] = null;
        } else {
          updatedShowNewInvoice[index] = newIcon;
        }
        return null;
      });
      setShowNewInvoice(updatedShowNewInvoice);
    }
  }, [fiatList]);
  return (
    <TableList headerCells={dataHeaderInvoiceTable()}>
      {!isLoading ? (
        fiatList.map((row, index: number) => (
          <TableRow key={row.reference}>
            <TableCell>
              {row.reference}
              {showNewInvoice[index]}
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(row.order_id)}
            </TableCell>
            <TableCell align="center">
              <Box display="flex" justifyContent="center">
                {Separator(row.amount)}
                {getFormattedCurrencyLabelForFiat(row)}
              </Box>
            </TableCell>
            <TableCell
              align="center"
              sx={{
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Box
                onClick={() =>
                  copyToClipboard(
                    import.meta.env.VITE_CHECKOUT + 'fiat/' + row.id + '/'
                  )
                }
                display="flex"
                alignItems="center"
                justifyContent="center"
                sx={{ whiteSpace: 'nowrap' }}
              >
                <Typography
                  sx={{
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: { xs: '100px', sm: '200px' },
                    direction: 'rtl',
                    textAlign: 'right',
                  }}
                  variant="xxSmallMedium"
                >
                  {import.meta.env.VITE_CHECKOUT  +
                    'fiat/' +
                    row.id}
                </Typography>
                <img src={CopyIcon} alt="icon" style={{ height: '18px', opacity: 0.6, cursor: 'pointer' }}/>
              </Box>
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {useFormattedDate(row.modified_at, 'DD MMM YYYY, hh:mm a')}
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {useFormattedDate(row.created_at, 'DD MMM YYYY, hh:mm a')}
            </TableCell>
            <TableCell
              align="center"
              onClick={() => {
                setIsOpen(true);
                setInformationModal(row);
              }}
            >
              <SvgIcon sx={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }}>
                <EyeIcon />
              </SvgIcon>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={7} />
      )}
    </TableList>
  );
};

export default TableFiat;
