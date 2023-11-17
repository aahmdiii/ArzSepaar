import React, {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {ZionModal} from '@new-zion/theme-ui';
import {useTranslation} from 'react-i18next';
import moment from 'moment';
import {IInvoiceListDto, IModalWatchTableItem} from '@merchant/app/modules/invoice/core/model';
import {fieldOrder, titles} from '@merchant/app/modules/invoice/core/constant';

const ModalWatchTableItem:FC<IModalWatchTableItem> = ({ itemsModal, isOpen, setIsOpen }) => {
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
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth='40%' title="Invoice">
      <Box display="flex" mt={2}>
        <Box display="flex" flexDirection="column" gap={2}>
          {fieldOrder.map((item) => (
            <Typography>
              {t(titles[item] as string)}
              :
              &nbsp;
            </Typography>
          ))}
        </Box>
        <Box display="flex" flexDirection="column" gap={2}>
          {fieldOrder.map((item: string) => (
            <Typography>
              {itemsModal[item] ? showItemsModal(itemsModal, item) : '-'}
            </Typography>
          ))}
        </Box>
      </Box>
    </ZionModal>
  )
}

export default ModalWatchTableItem;
