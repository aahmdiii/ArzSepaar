import { MainContainer } from '@new-arzsepaar/theme-ui';
import React, { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import {
  DonationContainer,
  DonationHeaderDescription,
} from '@checkout/app/modules/donation/core/styled';
import {
  IDonation,
  IDonationDtoOut,
} from '@checkout/app/modules/donation/core/model';
import {
  donationDtoOut,
  initialDonation,
} from '@checkout/app/modules/donation/core/constant';
import FormData from '@checkout/app/modules/donation/core/components/FormData';
import useApiHook from '@checkout/app/modules/donation/core/useApiHook';

const Donation = () => {
  // ------------------------- variables --------------------------------
  const [donation, setDonation] = useState<IDonation>(initialDonation);
  const [formData, setFormData] = useState<IDonationDtoOut>(donationDtoOut);

  const { generatePayment } = useApiHook({ setDonation, formData });
  return (
    <DonationContainer>
      <Box mb={'40px'}>
        <Typography variant={'xxLargeMedium'} color={'tertiary.600'}>
          {donation.shop_name}
        </Typography>
      </Box>
      <MainContainer>
        <Stack padding={'20px'}>
          <Stack>
            <Box mb={'30px'}>
              <Typography variant={'xLarge'} color={'tertiary.600'}>
                Payment details
              </Typography>
              <DonationHeaderDescription
                display={'flex'}
                alignItems={'center'}
                mt={'10px'}
                flexWrap={'wrap'}
              >
                <Typography
                  variant={'smallMedium'}
                  component={'span'}
                  color={'primary.contrastText'}
                >
                  Please, choose which cryptocurrency you are going to use for
                  your payment and fill out the other fields. If you have any
                  difficulties
                </Typography>
                <Typography
                  variant={'smallMedium'}
                  component={'span'}
                  color={'success.main'}
                  ml={'5px'}
                >
                  read this article.
                </Typography>
              </DonationHeaderDescription>
            </Box>
          </Stack>
          <FormData
            donation={donation}
            formData={formData}
            setFormData={setFormData}
            onSubmit={generatePayment}
          />
        </Stack>
      </MainContainer>
    </DonationContainer>
  );
};

export default Donation;
