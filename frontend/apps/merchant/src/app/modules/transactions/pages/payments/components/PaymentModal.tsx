import React, { FC } from 'react';
import { ArzSepaarModal } from '@new-arzsepaar/theme-ui';
import {
  IPaymentModal,
  IPaymentTable,
} from '@merchant/app/modules/transactions/core/model';
import Box from '@mui/material/Box';
import {
  colorStatus,
  fieldOrderTransactionModal,
  titlesOrderTransactionModal,
} from '@merchant/app/modules/transactions/core/constant';
import Typography from '@mui/material/Typography';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';
import { Separator } from '@new-arzsepaar/theme-ui';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';
import { getFormattedCurrencyLabel } from 'libs/utils';

const PaymentModal: FC<IPaymentModal> = ({ setIsOpen, isOpen, listTable, resolve, loading }) => {
  const { t } = useTranslation();
  const showItemsModal = (item: IPaymentTable, typeTitle: string) => {
    if (typeTitle === 'created_at' || typeTitle === 'modified_at') {
      return useFormattedDate(item[typeTitle] as string, 'DD MMM YYYY, hh:mm a');
    } else if (
      typeTitle === 'commission' ||
      typeTitle === 'outcome_amount' ||
      typeTitle === 'amount' ||
      typeTitle === 'fee' ||
      typeTitle === 'received_amount'
    ) {
      return Separator(item[typeTitle]) + ' ' + getFormattedCurrencyLabel(item);
    } else if (typeTitle === 'address') {
      return (
        <Link sx={{color: 'inherit'}} href={`${item?.network_explorer_url}/${item?.address}`} target="_blank" rel="noopener noreferrer">
          {item?.address}
        </Link>
      );
    }
    else if (typeTitle === 'deposit_hash') {
      return (
        <Link sx={{color: 'inherit'}} href={`${item?.network_explorer_url}/${item?.deposit_hash}`} target="_blank" rel="noopener noreferrer">
          {item?.deposit_hash}
        </Link>
      );
    }else {
      return item[typeTitle]?.toString();
    }
  };

  return (
    <ArzSepaarModal
      setIsOpen={setIsOpen}
      isOpen={isOpen}
      minWidth="600px"
      title={t('transactions.paymentDetails')}
    >
      <Box display="flex" flexDirection="column" mt={1}>
        <Box display="flex" flexDirection="column" width="100%" height={'500px'} overflow="auto">
          {fieldOrderTransactionModal.map((item: string) => {
            return (
              <Box
                key={item} // Added key to avoid React warning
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
                          ? colorStatus[listTable[item].toLowerCase()]
                          : '',
                    }}
                  >
                    {listTable[item] !== null && listTable[item] !== ''
                      ? showItemsModal(listTable, item)
                      : '-'}
                  </Typography>
                </Box>
              </Box>
            );
          })}
          <Box>
            <Button variant="contained" sx={{ marginBottom: '5px' }} onClick={() => resolve()}>
              {loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (<Typography>{t('transactions.resolve')}</Typography>)
              }
            </Button>
          </Box>
        </Box>
      </Box>
    </ArzSepaarModal>
  );
};

export default PaymentModal;
