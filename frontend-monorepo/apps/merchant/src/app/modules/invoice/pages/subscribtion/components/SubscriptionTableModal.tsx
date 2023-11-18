import { FC } from 'react';
import { TableList } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Button from '@mui/material/Button';
import { headerList } from '../core/constant';
import { ISubscriptionInfoTable } from '@merchant/app/modules/invoice/core/model';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';

type ListProps = {
  subscriptionList?: ISubscriptionInfoTable[];
};
const SubscriptionTableModal: FC<ListProps> = ({ subscriptionList }) => {
  return (
    <TableList headerCells={headerList}>
      {subscriptionList?.map((row) => (
        <TableRow key={row.email} sx={{ padding: '10px !important' }}>
          <TableCell align="left" sx={{ padding: '10px !important' }}>
            {row.email}
          </TableCell>
          <TableCell align="right" sx={{ padding: '10px !important' }}>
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
          <TableCell align="right" sx={{ padding: '10px !important' }}>
            <Button
              variant="outlined"
              color="error"
              size="small"
              sx={{ mt: 0 }}
            >
              Unsubscription
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </TableList>
  );
};

export default SubscriptionTableModal;
