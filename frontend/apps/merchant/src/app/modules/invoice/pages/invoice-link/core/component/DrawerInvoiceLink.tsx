import { FC } from 'react';
import moment from 'moment/moment';
import { ZionDrawer } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IDrawerProps } from '@merchant/core/models/drawer';
import { IInvoiceListDto } from '@merchant/app/modules/invoice/core/model';
import { fieldOrder, titles } from '@merchant/app/modules/invoice/core/constant';
import { ZionColor } from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';

export interface IDrawerInvoiceLink extends IDrawerProps {
  invoiceList: IInvoiceListDto;
}

const DrawerInvoiceLink: FC<IDrawerInvoiceLink> = ({
  invoiceList,
  drawerPosition,
  setOpen,
  open,
}) => {
  const {t} = useTranslation()
  const showItemsModal = (item: any, title: string) => {
    if (title === 'created_at' || title === 'modified_at') {
      return moment(item[title] as string).format('DD MMM YYYY, hh:mm a');
    } else if (title === 'amount') {
      return item[title] + ` (${item.currency})`;
    } else {
      return item[title]?.toString();
    }
  };
  return (
    <ZionDrawer drawerPosition={drawerPosition} open={open} setOpen={setOpen}>
      <Box padding={2}>
        <Typography variant="xLarge">{t('invoiceTools.invoiceDetails')}</Typography>
        <Box overflow="scroll none" maxHeight={550}>
          {fieldOrder.map((item) => (
            <Box display="flex" flexDirection="column" mt={1}>
              <Typography
                typography="xxSmallSemiBold"
                color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
              >
                {t(titles[item])}
              </Typography>
              <Typography
                sx={{ wordWrap: 'break-word' }}
                variant="xxSmallSemiBold"
              >
                {invoiceList[item] !== null && invoiceList[item] !== ''
                  ? showItemsModal(invoiceList, item)
                  : '-'}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </ZionDrawer>
  );
};

export default DrawerInvoiceLink;
