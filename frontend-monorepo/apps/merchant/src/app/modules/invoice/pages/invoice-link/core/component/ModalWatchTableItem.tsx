import React, {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {ZionModal} from '@new-zion/theme-ui';
import {useTranslation} from 'react-i18next';
import moment from 'moment';
import {IInvoiceListDto} from '@merchant/app/modules/invoice/core/model';
import {fieldOrder, titles} from '@merchant/app/modules/invoice/core/constant';

export interface IModalWatchTableItem {
  itemsModal: IInvoiceListDto,
  setIsOpen: (event: boolean) => void,
  isOpen: boolean
}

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
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth='40%'>
      <Box display="flex">
        <Box display="flex" flexDirection="column" gap={2}>
          {fieldOrder.map((item) => (
            <Typography>
              {/* @ts-ignore*/}
              {t(titles[item])}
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
