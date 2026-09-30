import React, { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import {
  IInvoiceListDto,
  IModalWatchTableItem,
} from '@merchant/app/modules/payment-tools/core/model';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import {useTranslation} from 'react-i18next';
import {Separator} from '@new-arzsepaar/theme-ui';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';
import { getFormattedCurrencyLabelForFiat } from 'libs/utils';
import {
  colorStatus,
  titlesOrderTransactionModal
} from '@merchant/app/modules/transactions/core/constant';
import { fieldOrderFiatModal } from '@merchant/app/modules/transactions/pages/fiat/core/constant';

const ModalWatchTableItem: FC<IModalWatchTableItem> = ({
  itemsModal,
  isOpen,
  setIsOpen,
}) => {
  const {t} = useTranslation();
  const showItemsModal = (item: IInvoiceListDto, typeTitle: string) => {
    if (typeTitle === 'created_at' || typeTitle === 'modified_at') {
      return useFormattedDate(item[typeTitle] as string, 'DD MMM YYYY, hh:mm a');
    } else if (
      typeTitle === 'commission' ||
      typeTitle === 'amount' ||
      typeTitle === 'fee'
    ) {
      return Separator(item[typeTitle]) + ' ' + getFormattedCurrencyLabelForFiat(item);
    } else {
      return item[typeTitle]?.toString();
    }
  };

  return (
    <ArzSepaarModal
      setIsOpen={setIsOpen}
      isOpen={isOpen}
      minWidth="600px"
      title={t('Fiat Payment Detail')}
    >
      <Box display="flex" flexDirection="column" mt={1}>
        <Box display="flex" flexDirection="column" width="100%" height={'370px'} overflow="auto">
          {fieldOrderFiatModal.map((item: string) => {
            return (
              <Box
                key={item}
                display="flex"
                width="100%"
                flexDirection={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                marginTop="7px"
              >
                <Typography
                  typography="xxSmallSemiBold"
                  width={'30%'}
                  color={(theme) =>
                    (theme.palette.tertiary as ArzSepaarColor)['100']
                  }
                >
                  {t(titlesOrderTransactionModal[item])}: &nbsp;
                </Typography>
                <Box display="flex" justifyContent="start" width="65%">
                  <Typography
                    variant="xxSmallSemiBold"
                    sx={{
                      lineBreak: 'anywhere',
                      color:
                        item === 'status'
                          ? colorStatus[item.toLowerCase()]
                          : '',
                    }}
                  >
                    {itemsModal[item] !== null && itemsModal[item] !== ''
                      ? showItemsModal(itemsModal, item)
                      : '-'}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
    </ArzSepaarModal>
  );
};

export default ModalWatchTableItem;
