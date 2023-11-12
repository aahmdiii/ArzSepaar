import {
  ContainerBox,
  ContentOne,
  ContentTwo,
  Main,
  PaymentHeader,
} from '@checkout/app/modules/payment/core/styled';
import Typography from '@mui/material/Typography';
import React, { useContext, useEffect, useState } from 'react';
import SectionOne from '@checkout/app/modules/payment/core/components/SectionOne';
import SectionTwo from '@checkout/app/modules/payment/core/components/SectionTwo';
import WarningAlert from '@checkout/app/modules/payment/core/components/WarningAlert';
import Stepper from '@checkout/app/modules/payment/core/components/Stepper';
import Divider from '@mui/material/Divider';
import OrderInfo from '@checkout/app/modules/payment/core/components/OrderInfo';
import FAQ from '@checkout/app/modules/payment/core/components/FAQ';
import { colors, Footer } from '@new-zion/theme-ui';
import Timer from '@checkout/app/modules/payment/core/components/Timer';
import Stack from '@mui/material/Stack';
import { PaymentContext } from '@checkout/core/context/Payment';
import InfoIcon from '@new-zion/assets/svg/exclamation-circle.svg';
import SvgIcon from '@mui/material/SvgIcon';
import { useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { paymentApi } from '@checkout/app/modules/payment/core/service';
import { PAYMENT_STATUS } from '@checkout/app/modules/payment/core/model';
import { LoadingContext } from '@checkout/core/context/Loading';

const Payment = () => {
  // ---------------------- variables ----------------------------
  const { context } = useContext(PaymentContext);
  const [hasTime, setHasTime] = useState<boolean>(true);
  const [status, setStatus] = useState<PAYMENT_STATUS>(PAYMENT_STATUS.PENDING);
  const { id } = useParams();

  // ---------------------- methods ----------------------------
  const { mutate: getPaymentStatus } = useMutation(paymentApi.getPaymentStatus);
  const getPayment = () => {
    if (id) {
      getPaymentStatus(
        { id },
        {
          onSuccess: ({ data }) => {
            setStatus(data.status);
          },
        }
      );
    }
  };
  const checkTime = () => {
    if (hasTime) {
      return (
        <>
          <SectionOne
            qrCode={context.address}
            expiryDate={new Date(context.due_date)}
          />
          <SectionTwo
            amount={context.amount}
            coin={context.coin_code}
            network={context.network_name}
            address={context.address}
          />
          <WarningAlert />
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
            <InfoIcon />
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
    setInterval(() => {
      getPayment();
    }, 10000);
  }, [id]);

  return (
    <>
      <PaymentHeader>
        <Typography variant={'xxLargeMedium'} sx={{ fontWeight: 600 }}>
          DB Zion
        </Typography>
      </PaymentHeader>
      <Main>
        <ContainerBox>
          <ContentOne>{checkTime()}</ContentOne>
          <ContentTwo>
            <Stack sx={{ display: { xs: 'none', lg: 'block' } }}>
              <Stack>
                <Typography
                  variant={'xxLargeMedium'}
                  color={'tertiary.600'}
                  mb={'30px'}
                >
                  {context.shop_name}
                </Typography>
                <Typography
                  variant={'xxSmallMedium'}
                  color={'primary.contrastText'}
                  component={'p'}
                  padding={{ lg: '0 24px 20px 0', xl: '0 55px 20px 0' }}
                >
                  The address is valid for the specified period only
                </Typography>
              </Stack>
              <Timer
                expiryDate={new Date(context.due_date)}
                onExpiryDate={(hasTime) => setHasTime(false)}
              />
            </Stack>
            <OrderInfo
              orderId={context.order_id}
              description={context.order_description}
            />
            <Divider />
            <Stepper status={status ?? false} />
            <Divider />
            <FAQ />
            <Divider />
            <Footer />
          </ContentTwo>
        </ContainerBox>
      </Main>
    </>
  );
};

export default Payment;
