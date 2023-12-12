import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CircleRoundIcon from '@new-zion/assets/svg/check-round.svg';
import ClockIcon from '@new-zion/assets/svg/clock.svg';
import ClockRedIcon from '@new-zion/assets/svg/clock-red.svg';
import {
  StepNoIcon,
  StepWithIcon,
} from '@checkout/app/modules/payment/core/styled';
import { PAYMENT_STATUS } from '@checkout/app/modules/payment/core/model';
import { FC } from 'react';
import { paymentStatus } from '@checkout/app/modules/payment/core/constant';

type Props = {
  status: PAYMENT_STATUS | boolean;
  onComplete:()=>void
};
const Stepper: FC<Props> = ({ status,onComplete }) => {
  // ---------------------------- methods --------------------------
  const checkState = () => {
    switch (status) {
    case PAYMENT_STATUS.PENDING:
      return (
        <>
          <StepWithIcon>
            <ClockIcon />
            <Typography variant={'smallMedium'} color={'#F7931A'}>
              {paymentStatus[0]}
            </Typography>
          </StepWithIcon>
          {paymentStatus.map(
            (item, index) =>
              index > 0 && (
                <StepNoIcon key={index}>
                  <Typography variant={'smallMedium'} color={'#0f172a80'}>
                    {item}
                  </Typography>
                </StepNoIcon>
              )
          )}
        </>
      );
    case PAYMENT_STATUS.CONFIRMING:
      return (
        <>
          <StepWithIcon>
            <CircleRoundIcon />
            <Typography variant={'smallMedium'} color={'success.main'}>
              {paymentStatus[0]}
            </Typography>
          </StepWithIcon>
          <StepWithIcon>
            <ClockIcon />
            <Typography variant={'smallMedium'} color={'#F7931A'}>
              {paymentStatus[1]}
            </Typography>
          </StepWithIcon>
          {paymentStatus.map(
            (item, index) =>
              index > 1 && (
                <StepNoIcon key={index}>
                  <Typography variant={'smallMedium'} color={'#0f172a80'}>
                    {item}
                  </Typography>
                </StepNoIcon>
              )
          )}
        </>
      );
    case PAYMENT_STATUS.COMPLETED:
    case PAYMENT_STATUS.DELAYED:
    case PAYMENT_STATUS.MULTIPLE:
    case PAYMENT_STATUS.OVERPAID:
    case PAYMENT_STATUS.UNDERPAID:
      onComplete();
      return paymentStatus.map((item, index) => (
        <StepWithIcon key={index}>
          <CircleRoundIcon />
          <Typography variant={'smallMedium'} color={'success.main'}>
            {item}
          </Typography>
        </StepWithIcon>
      ));
    case PAYMENT_STATUS.CANCELED:
    case PAYMENT_STATUS.EXPIRED:
    case PAYMENT_STATUS.REJECTED:
      return paymentStatus.map((item, index) => (
        <StepWithIcon key={index}>
          <ClockRedIcon />
          <Typography variant={'smallMedium'} color={'error.main'}>
            {item}
          </Typography>
        </StepWithIcon>
      ));
    }
  };

  return (
    <Stack padding={'20px 0'} gap={'17px'}>
      {status && checkState()}
    </Stack>
  );
};

export default Stepper;
