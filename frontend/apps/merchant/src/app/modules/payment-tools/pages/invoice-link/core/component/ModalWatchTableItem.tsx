import React, { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import {
  IInvoiceListDto,
  IModalWatchTableItem,
} from '@merchant/app/modules/payment-tools/core/model';
import {
  fieldOrder,
  titles,
} from '@merchant/app/modules/payment-tools/core/constant';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';
import {Separator} from '@new-arzsepaar/theme-ui';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';
import { getFormattedCurrencyLabel } from 'libs/utils';

const ModalWatchTableItem: FC<IModalWatchTableItem> = ({
  itemsModal,
  isOpen,
  setIsOpen,
}) => {
  const {t} = useTranslation();
  const showItemsModal = (item: IInvoiceListDto, typeTitle: string) => {
    if (typeTitle === 'created_at' || typeTitle === 'modified_at') {
      return  useFormattedDate(item[typeTitle] as string, 'DD MMM YYYY, hh:mm a');
    } else if (typeTitle === 'amount') {
      return Separator(item[typeTitle]) + ' ' + getFormattedCurrencyLabel(item);
    } else {
      return item[typeTitle]?.toString();
    }
  };

  return (
    <ArzSepaarModal
      setIsOpen={setIsOpen}
      isOpen={isOpen}
      minWidth="600px"
      title={t('invoiceTools.invoiceDetails')}
    >
      <Box display="flex" alignItems="center" mt={1}>
        <Box display="flex" flexDirection="column" width="100%">
          {fieldOrder.map((item: string) => (
            <Box
              display="flex"
              width="100%"
              flexDirection={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              marginTop="7px"
            >
              <Typography
                typography="xxSmallSemiBold"
                color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
              >
                {t(titles[item])}: &nbsp;
              </Typography>
              <Box
                display="flex"
                justifyContent="start"
                width="70%"
                marginLeft={{ md: '15px' }}
              >
                <Typography
                  sx={{ lineBreak: 'anywhere' }}
                  variant="xxSmallSemiBold"
                >
                  {itemsModal[item] !== null && itemsModal[item] !== ''
                    ? showItemsModal(itemsModal, item)
                    : '-'}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </ArzSepaarModal>
  );
};

export default ModalWatchTableItem;
