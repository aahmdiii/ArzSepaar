import React, {FC} from 'react';
import {ZionModal} from '@new-zion/theme-ui';
import {IPaymentModal, IPaymentTable} from '@merchant/app/modules/transactions/core/model';
import Box from '@mui/material/Box';
import {
  fieldOrderTransactionModal,
  titlesOrderTransactionModal
} from '@merchant/app/modules/transactions/core/constant';
import Typography from '@mui/material/Typography';
import moment from 'moment/moment';

const PaymentModal:FC<IPaymentModal> = ({ setIsOpen, isOpen, listTable }) => {

  const showItemsModal = (item: IPaymentTable, typeTitle: string) => {
    if (typeTitle === 'created_at' || typeTitle === 'modified_at') {
      return moment(item[typeTitle] as string).format('DD MMM YYYY hh:mm a');
    } else if (typeTitle === 'standard_amount') {
      return item[typeTitle] + ` (${item.currency})`;
    } else {
      return item[typeTitle]?.toString();
    }
  };

  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth='600px' title="Paymnet">
      <Box display="flex" alignItems="center" mt={1}>
        <Box display="flex" flexDirection="column">
          {fieldOrderTransactionModal.map((item: string) => (
            <Box display="flex">
              <Typography>
                {titlesOrderTransactionModal[item]}:
                &nbsp;
              </Typography>
              <Typography>
                {listTable[item] ? showItemsModal(listTable, item) : '-'}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </ZionModal>
  )
}

export default PaymentModal;
