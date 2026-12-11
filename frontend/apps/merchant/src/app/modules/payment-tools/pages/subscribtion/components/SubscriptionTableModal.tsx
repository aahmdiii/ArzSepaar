import React, { FC, useCallback } from 'react';
import { TableList } from '@new-arzsepaar/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { headerList } from '../core/constant';
import { ISubscriptionInfoTable } from '@merchant/app/modules/payment-tools/core/model';
import { toast } from 'react-toastify';
import CopyIcon from '/assets/copyMini.svg?url';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

type ListProps = {
  subscriptionList?: ISubscriptionInfoTable[];
};
const SubscriptionTableModal: FC<ListProps> = ({ subscriptionList }) => {
  const theme = useTheme();
  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <TableList headerCells={headerList}>
      {subscriptionList?.map((row) => (
        <TableRow key={row.email} sx={{ padding: '10px !important' }}>
          <TableCell align="center" sx={{ padding: '10px !important' }}>
            {row.email}
          </TableCell>
          <TableCell align="center" sx={{ padding: '10px !important' }}>
            {row.active ? (
              <Typography variant="xxSmallMedium" color="success.main">
                Active
              </Typography>
            ) : (
              <Typography variant="xxSmallMedium" color="#FBC132">
                Inactive
              </Typography>
            )}
          </TableCell>
          <TableCell
            align="center"
            sx={{
              padding: '10px !important',
              alignItems: 'center',
              whiteSpace: 'nowrap',
              justifyContent: 'center',
              display: isMobile ? 'none' : 'flex',
            }}
            onClick={() =>
              copyToClipboard(`${import.meta.env.VITE_CHECKOUT}subscription/${row.id}/`)
            }
          >
            <Typography sx={{ cursor: 'pointer' }} variant="xxSmallMedium">
              {import.meta.env.VITE_CHECKOUT.substr(0, 5) +
                '...' +
                'subscription/' +
                row.id.substr(0, 10) +
                '...'}
            </Typography>
            <img src={CopyIcon} alt="icon" style={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }}/>
          </TableCell>
        </TableRow>
      ))}
    </TableList>
  );
};

export default SubscriptionTableModal;
