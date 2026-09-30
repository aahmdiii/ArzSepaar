import React, { useState } from 'react';
import Stack from '@mui/material/Stack';
import { PoseHeader } from '@checkout/app/modules/pos/core/styled';
import logo from '@new-arzsepaar/assets/png/logo.png';
import useApiHook from '@checkout/app/modules/pos/core/useApiHook';

const Pose = () => {
  // ------------------------- variables --------------------------------
  const [step, setStep] = useState<number>(0);

  // ------------------------- methods --------------------------------

  const { stepOne, stepTwo } = useApiHook({ setStep });

  return (
    <Stack width={'100%'} maxWidth={375} margin={'0 auto'} gap={'20px'}>
      <PoseHeader>
        <img src={logo} alt="ArzSepaar" style={{ height: 36, width: 'auto' }} />
      </PoseHeader>
      {step === 0 ? stepOne() : stepTwo()}
    </Stack>
  );
};

export default Pose;
