import { FC } from 'react';
import { ZionDrawer } from '@new-zion/theme-ui';
import { IDrawerProps } from '@merchant/core/models/drawer';
import { IPaymentTable } from '@merchant/app/modules/transactions/core/model';
import {
  colorStatus,
  fieldOrderTransactionModal, titlesOrderTransactionModal,
} from '@merchant/app/modules/transactions/core/constant';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import moment from 'moment';
import { ZionColor } from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';

export interface IPaymentsDrawerProps extends IDrawerProps {
  paymentList: IPaymentTable;
}

const PaymentDrawer: FC<IPaymentsDrawerProps> = ({
  drawerPosition,
  setOpen,
  open,
  paymentList,
}) => {
  const showItemsModal = (item: IPaymentTable, title: string) => {
    if (title === 'created_at' || title === 'modified_at') {
      return moment(item[title] as string).format('DD MMM YYYY, hh:mm a');
    } else if (title === 'amount') {
      return item[title] + ` (${item.currency})`;
    } else {
      return item[title]?.toString();
    }
  };
  const {t} = useTranslation();
  return (
    <ZionDrawer drawerPosition={drawerPosition} open={open} setOpen={setOpen}>
      <Box padding={2}>
        <Typography
          color={(theme) => (theme.palette.primary as ZionColor)['dark']}
          variant="xLarge"
        >
          {'Payment details'}
        </Typography>
        <Box overflow="scroll none" maxHeight={550}>
          {fieldOrderTransactionModal.map((item) => (
            <Box display="flex" flexDirection="column" mt={1}>
              <Typography
                typography="xxSmallSemiBold"
                color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
              >
                {t(titlesOrderTransactionModal[item])}
              </Typography>
              <Typography
                variant="xxSmallSemiBold"
                sx={{
                  lineBreak: 'anywhere',
                  color:
                    item === 'status'
                      ? colorStatus[paymentList[item].toLowerCase()]
                      : '',
                }}
              >
                {paymentList[item] !== null && paymentList[item]
                  ? showItemsModal(paymentList, item)
                  : '-'}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </ZionDrawer>
  );
};

export default PaymentDrawer;
