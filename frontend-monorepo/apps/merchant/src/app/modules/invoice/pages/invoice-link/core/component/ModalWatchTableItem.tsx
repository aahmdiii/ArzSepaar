import React, { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ZionModal } from '@new-zion/theme-ui';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import {
  IInvoiceListDto,
  IModalWatchTableItem,
} from '@merchant/app/modules/invoice/core/model';
import {
  fieldOrder,
  titles,
} from '@merchant/app/modules/invoice/core/constant';
import { ZionColor } from '@mui/material/styles/createPalette';
import {
  fieldOrderTransactionModal,
  titlesOrderTransactionModal,
} from '@merchant/app/modules/transactions/core/constant';

const ModalWatchTableItem: FC<IModalWatchTableItem> = ({
  itemsModal,
  isOpen,
  setIsOpen,
}) => {
  const { t } = useTranslation();

  const showItemsModal = (item: IInvoiceListDto, typeTitle: string) => {
    if (typeTitle === 'created_at' || typeTitle === 'modified_at') {
      return moment(item[typeTitle] as string).format('DD MMM YYYY hh:mm a');
    } else if (typeTitle === 'standard_amount') {
      return item[typeTitle] + ` (${item.currency_name})`;
    } else {
      return item[typeTitle]?.toString();
    }
  };

  return (
    <ZionModal
      setIsOpen={setIsOpen}
      isOpen={isOpen}
      minWidth="600px"
      title={`Invoice ${itemsModal.reference}`}
    >
      <Box display="flex" alignItems="center" mt={1}>
        <Box display="flex" flexDirection="column">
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
                color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
              >
                {titles[item]}: &nbsp;
              </Typography>
              <Box
                display="flex"
                justifyContent="start"
                width="58%"
                marginLeft="15px"
              >
                <Typography sx={{ lineBreak: 'anywhere' }}>
                  {itemsModal[item] ? showItemsModal(itemsModal, item) : '-'}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </ZionModal>
  );
};

export default ModalWatchTableItem;
