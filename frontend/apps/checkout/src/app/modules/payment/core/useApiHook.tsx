import React, {useEffect} from 'react';
import {PAYMENT_STATUS, PaymentInfoType} from '@checkout/app/modules/payment/core/model';
import {useParams} from 'react-router-dom';
import {useMutation} from '@tanstack/react-query';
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
  const {mutate: getPaymentStatus} = useMutation(paymentApi.getPaymentStatus);
  const getPayment = () => {
    if (id) {
      getPaymentStatus(
        {id},
        {
          onSuccess: ({data}) => {
            setPaymentInfo(data);
          },
        }
      );
    }
  };
  const checkStatusPayment = (status:PAYMENT_STATUS) => {
    if (status === PAYMENT_STATUS.COMPLETED || status === PAYMENT_STATUS.MULTIPLE || status === PAYMENT_STATUS.OVERPAID || status === PAYMENT_STATUS.UNDERPAID ) {
      return true
    }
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
            currency={paymentInfo.currency}
            address={paymentInfo.address}
          />
          <WarningAlert amount={paymentInfo.amount} currency={paymentInfo.currency}/>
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
  // ---------------------- useEffects ----------------------------

  useEffect(() => {
    getPayment();
    const time = setInterval(() => {
      getPayment();
    }, 5000);
    return () => clearInterval(time);
  }, [id]);

  return {checkTime};
};

export default useApiHook;
