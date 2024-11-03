import React from 'react';
import {
  PAYMENT_STATUS,
  PaymentInfoType,
} from '@checkout/app/modules/payment/core/model';
import {useParams} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {paymentApi} from '@checkout/app/modules/payment/core/service';
import SectionOne from '@checkout/app/modules/payment/core/components/SectionOne';
import SectionTwo from '@checkout/app/modules/payment/core/components/SectionTwo';
import WarningAlert from '@checkout/app/modules/payment/core/components/WarningAlert';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import {colors} from '@new-zion/theme-ui';
import InfoIcon from '@new-zion/assets/svg/exclamation-circle.svg';
import Typography from '@mui/material/Typography';
import SuccessIcon from '@new-zion/assets/svg/check-round-outline.svg'

type Props = {
  pause: boolean;
  paymentInfo: PaymentInfoType | null;
  setPaymentInfo: React.Dispatch<React.SetStateAction<PaymentInfoType | null>>;
};
const useApiHook = ({paymentInfo, setPaymentInfo, pause}: Props) => {
  // ---------------------- variables ----------------------------

  const {id} = useParams();

  // ---------------------- methods ----------------------------
  const {} = useQuery(['paymentStatus'], () => paymentApi.getPaymentStatus({id: id as any}), { refetchInterval: 5000, onSuccess: ({data}) => setPaymentInfo(data) });

  const checkStatusPayment = (status:PAYMENT_STATUS) => {
    if (paymentInfo?.success_url) location.href = paymentInfo?.success_url;
    if (status === PAYMENT_STATUS.COMPLETED || status === PAYMENT_STATUS.MULTIPLE || status === PAYMENT_STATUS.OVERPAID || status === PAYMENT_STATUS.UNDERPAID ) {
      return true
    } else if (status === PAYMENT_STATUS.CANCELED || status === PAYMENT_STATUS.EXPIRED || status === PAYMENT_STATUS.REJECTED) if (paymentInfo?.success_url) location.href = paymentInfo?.success_url;

    return false;
  }
  const checkTime = () => {
    if (checkStatusPayment(paymentInfo?.status as PAYMENT_STATUS)) {
      return (
        <Stack mt={'20px'} gap={'20px'}>
          <SvgIcon
            sx={{
              width: '55px',
              height: '55px',
              ml: 0.5,
              color: colors.error.main,
            }}
          >
            <SuccessIcon/>
          </SvgIcon>
          <Typography variant={'xLarge'} color={'success.main'}>
            Success! Your transaction was successful and has been sent to seller
          </Typography>
          <Typography variant={'medium'} color={'primary.contrastText'}>
            If you already sent the money please contact the shop
          </Typography>
          <Typography variant={'regularBold'} color={'tertiary.600'}>
            Do not try to send money to the same address again!
          </Typography>
        </Stack>
      )
    } else if (
      (paymentInfo?.status !== 'Expired' && paymentInfo?.status !== 'Rejected') &&
      paymentInfo &&
      !pause
    ) {
      return (
        <>
          <SectionOne
            qrCode={paymentInfo.address}
            expiryDate={new Date(paymentInfo.due_date)}
          />
          <SectionTwo
            amount={paymentInfo.amount}
            amount_value={paymentInfo.amount_value}
            coin_code={paymentInfo.coin_code}
            address={paymentInfo.address}
            network_token_standard={paymentInfo.network_token_standard}
          />
          <WarningAlert amount={paymentInfo.amount} coin_code={paymentInfo.coin_code} network_token_standard={paymentInfo.network_token_standard} />
        </>
      );
    } else {
      return (
        <Stack mt={'20px'} gap={'20px'}>
          <SvgIcon
            sx={{
              width: '55px',
              height: '55px',
              ml: 0.5,
              color: colors.error.main,
            }}
          >
            <InfoIcon/>
          </SvgIcon>
          <Typography variant={'xLarge'} color={'error.main'}>
            Time limit for this address has expired. Please, create a new one{' '}
          </Typography>
          <Typography variant={'medium'} color={'primary.contrastText'}>
            If you already sent the money please contact the shop
          </Typography>
          <Typography variant={'regularBold'} color={'tertiary.600'}>
            Do not try to send money to the same address again!
          </Typography>
        </Stack>
      );
    }
  };
  return {checkTime};
};

export default useApiHook;
