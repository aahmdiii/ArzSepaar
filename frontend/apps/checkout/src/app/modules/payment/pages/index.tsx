import {
  ContainerBox,
  ContentOne,
  ContentTwo,
  Main,
  PaymentHeader,
} from '@checkout/app/modules/payment/core/styled';
import Typography from '@mui/material/Typography';
import React, { useContext, useState } from 'react';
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
import { getFormattedCurrencyLabel } from 'libs/utils/currencyUtils';

const Payment = () => {
  // ---------------------- variables ----------------------------
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfoType | null>(null);
  const { pause, setPause } = useContext(PauseContext);
  const { checkTime } = useApiHook({ paymentInfo, setPaymentInfo, pause });
  return (
    <>
      <PaymentHeader>
        <Typography variant={'xxLargeMedium'} sx={{ fontWeight: 600 }}>
          <span translate='no'>Zion payment</span>
        </Typography>
      </PaymentHeader>
      {paymentInfo && (
        <Main>
          <ContainerBox>
            <ContentOne>{checkTime()}</ContentOne>
            <ContentTwo>
              <Stack sx={{ display: { xs: 'none', lg: 'block' } }}>
                <Stack>
                  <a style={{textDecoration: 'none'}} target="_blank" href={`${import.meta.env.VITE_AUTH}ref/${paymentInfo.default_referral_slug}/`}>
                    <Typography variant="xxLargeMedium" color="tertiary.600" mb="30px">
                      {paymentInfo.shop_name}
                    </Typography>
                  </a>
                  <Typography
                    variant={'xxSmallMedium'}
                    color={'primary.contrastText'}
                    component={'p'}
                    padding={{lg: '0 24px 20px 0', xl: '0 55px 20px 0'}}
                  >
                    The address is valid for the specified period only
                  </Typography>
                </Stack>
                <Timer
                  expiryDate={new Date(paymentInfo.due_date)}
                  isPause={pause}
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
              <FAQ coin_label={getFormattedCurrencyLabel(paymentInfo)}/>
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
