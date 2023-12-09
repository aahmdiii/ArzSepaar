import {
  ContainerBox,
  ContentOne,
  ContentTwo,
  Main,
  PaymentHeader,
} from '@checkout/app/modules/payment/core/styled';
import Typography from '@mui/material/Typography';
import React, { useContext, useEffect, useState } from 'react';
import Stepper from '@checkout/app/modules/payment/core/components/Stepper';
import Divider from '@mui/material/Divider';
import OrderInfo from '@checkout/app/modules/payment/core/components/OrderInfo';
import FAQ from '@checkout/app/modules/payment/core/components/FAQ';
import { Footer } from '@new-zion/theme-ui';
import Timer from '@checkout/app/modules/payment/core/components/Timer';
import Stack from '@mui/material/Stack';
import { PaymentInfoType } from '@checkout/app/modules/payment/core/model';
import useApiHook from '@checkout/app/modules/payment/core/useApiHook';
import { PauseContext } from '@checkout/app/modules/payment/core/pauseContext';
import { footerText } from '@checkout/core/constant';

const Payment = () => {
  // ---------------------- variables ----------------------------
  const [hasTime, setHasTime] = useState<boolean | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfoType | null>(null);
  const { pause, setPause } = useContext(PauseContext);
  const { checkTime } = useApiHook({ hasTime, paymentInfo, setPaymentInfo });

  return (
    <>
      <PaymentHeader>
        <Typography variant={'xxLargeMedium'} sx={{ fontWeight: 600 }}>
          DB Zion
        </Typography>
      </PaymentHeader>
      {paymentInfo && (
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
                    {paymentInfo.shop_name}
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
                  expiryDate={new Date(paymentInfo.due_date)}
                  isPause={pause}
                  onExpiryDate={() => setHasTime(false)}
                />
              </Stack>
              <OrderInfo
                orderId={paymentInfo.order_id}
                description={paymentInfo.order_description}
              />
              <Divider />
              <Stepper
                status={paymentInfo.status ?? false}
                onComplete={() => setPause(true)}
              />
              <Divider />
              <FAQ currency={paymentInfo.currency} />
              <Divider />
              <Footer footerText={footerText} />
            </ContentTwo>
          </ContainerBox>
        </Main>
      )}
    </>
  );
};

export default Payment;
