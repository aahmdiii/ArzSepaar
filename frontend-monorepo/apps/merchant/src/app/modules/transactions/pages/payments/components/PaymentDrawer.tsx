import {FC} from 'react';
import {ZionDrawer} from '@new-zion/theme-ui';
import {IDrawerProps} from '@merchant/core/models/drawer';
import {IPaymentTable} from '@merchant/app/modules/transactions/core/model';
import {fieldOrderTransactionModal} from '@merchant/app/modules/transactions/core/constant';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import moment from 'moment';

export interface IPaymentsDrawerProps extends IDrawerProps {
  paymentList: IPaymentTable
}

const PaymentDrawer:FC<IPaymentsDrawerProps> = ({ drawerPosition, setOpen, open, paymentList }) => {
  const showItemsModal = (item: IPaymentTable, title: string) => {
    if (title === 'created_at' || title === 'modified_at') {
      return moment(item[title] as string).format('DD MMM YYYY hh:mm a');
    } else if (title === 'standard_amount') {
      return item[title] + ` (${item.currency})`;
    } else {
      return item[title]?.toString();
    }
  };
  return (
    <ZionDrawer drawerPosition={drawerPosition} open={open} setOpen={setOpen}>
      <Box padding={2} overflow="scroll none" maxHeight={550}>
        {fieldOrderTransactionModal.map((item) => (
          <Box display="flex" flexDirection="column" mt={1}>
            <Typography>
              {item}
            </Typography>
            <Typography sx={{ wordWrap: 'break-word' }}>
              {paymentList[item] ? showItemsModal(paymentList, item) : '-'}
            </Typography>
          </Box>
        ))}
      </Box>
    </ZionDrawer>
  )
}

export default PaymentDrawer;
