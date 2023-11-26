import {FC, useCallback} from 'react';
import { TableList } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { headerList } from '../core/constant';
import { ISubscriptionInfoTable } from '@merchant/app/modules/invoice/core/model';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import {toast} from 'react-toastify';

type ListProps = {
  subscriptionList?: ISubscriptionInfoTable[];
};
const SubscriptionTableModal: FC<ListProps> = ({ subscriptionList }) => {
  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);
  return (
    <TableList headerCells={headerList}>
      {subscriptionList?.map((row) => (
        <TableRow key={row.email} sx={{ padding: '10px !important' }}>
          <TableCell align="center" sx={{ padding: '10px !important' }}>
            {import.meta.env.VITE_CHECKOUT}
            {row.id}/
            
          </TableCell>
          <TableCell align="center" sx={{ padding: '10px !important' }}>
            {row.email}
          </TableCell>
          <TableCell align="center" sx={{ padding: '10px !important' }}>
            {row.accepted ? (
              <Typography
                color={(theme) => (theme.palette.success as ZionColor)['200']}
                variant="xxSmallMedium"
              >
                Accepted
              </Typography>
            ) : (
              <Typography color="#F7931A" variant="xxSmallMedium">
                Not Accepted
              </Typography>
            )}
          </TableCell>
        </TableRow>
      ))}
    </TableList>
  );
};

export default SubscriptionTableModal;
