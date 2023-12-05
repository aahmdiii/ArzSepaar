import Box from '@mui/material/Box';
import { QRCodeSVG } from 'qrcode.react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import React, { FC, useContext } from 'react';
import Timer from '@checkout/app/modules/payment/core/components/Timer';
import { PauseContext } from '@checkout/app/modules/payment/core/pauseContext';

type Props = {
  qrCode: string;
  expiryDate: Date;
};
const SectionOne: FC<Props> = ({ qrCode, expiryDate }) => {
  const { pause } = useContext(PauseContext);
  return (
    <Box
      display={'flex'}
      alignItems={'center'}
      justifyContent={'space-between'}
      padding={'20px 0'}
    >
      <Box width={'120px'}>
        <QRCodeSVG value={qrCode} />
      </Box>
      <Stack
        width={'50%'}
        alignItems={{ xs: 'end', md: 'center' }}
        sx={{ display: { lg: 'none' } }}
      >
        <Box>
          <Timer expiryDate={expiryDate} isPause={pause} />
        </Box>
        <Typography
          variant={'xxSmallMedium'}
          textAlign={'right'}
          color={'primary.contrastText'}
          component={'p'}
        >
          The address is valid for the specified period only
        </Typography>
      </Stack>
    </Box>
  );
};
export default SectionOne;
