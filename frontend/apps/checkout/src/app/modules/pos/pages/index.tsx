import Typography from '@mui/material/Typography';
import React, { useState } from 'react';
import Stack from '@mui/material/Stack';
import { PoseHeader } from '@checkout/app/modules/pos/core/styled';
import useApiHook from '@checkout/app/modules/pos/core/useApiHook';

const Pose = () => {
  // ------------------------- variables --------------------------------
  const [step, setStep] = useState<number>(0);

  // ------------------------- methods --------------------------------

  const { stepOne, stepTwo } = useApiHook({ setStep });

  return (
    <Stack width={'100%'} maxWidth={375} margin={'0 auto'} gap={'20px'}>
      <PoseHeader>
        <Typography variant={'xxLargeMedium'} sx={{ fontWeight: 600 }}>
          ArzSepaar
        </Typography>
      </PoseHeader>
      {step === 0 ? stepOne() : stepTwo()}
    </Stack>
  );
};

export default Pose;
