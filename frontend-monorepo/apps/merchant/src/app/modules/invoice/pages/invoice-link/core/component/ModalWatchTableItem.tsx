import React, {FC} from 'react';
import Box from '@mui/material/Box';
import {fieldOrder, titles} from '@merchant/app/modules/invoice/pages/invoice-link/core/constant';
import Typography from '@mui/material/Typography';
import {ZionModal} from '@new-zion/theme-ui';
import {useTranslation} from 'react-i18next';
import moment from 'moment';

export interface IModalWatchTableItem {
  itemsModal: object,
  setIsOpen: (event: boolean) => void,
  isOpen: boolean
}

const ModalWatchTableItem:FC<IModalWatchTableItem> = ({ itemsModal, isOpen, setIsOpen }) => {
  const { t } = useTranslation();

  const showItemsModal = (item: boolean | string, typeTitle: string) =>  {
    if (typeTitle === 'created_at' || typeTitle === 'modified_at') {
      // @ts-ignore
      return moment(item).format('DD MMM YYYY hh:mm a')
    } else if (typeTitle === 'standard_amount') {
      // @ts-ignore
      return item[typeTitle] + ` (${item['currency_name']})`
    } else {
      // @ts-ignore
      return item[typeTitle].toString();
    }
  }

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
          {fieldOrder.map((item) => (
            <Typography>
              {/* @ts-ignore*/}
              {itemsModal[item] ? showItemsModal(itemsModal, item) : '-'}
            </Typography>
          ))}
        </Box>
      </Box>
    </ZionModal>
  )
}

export default ModalWatchTableItem;
