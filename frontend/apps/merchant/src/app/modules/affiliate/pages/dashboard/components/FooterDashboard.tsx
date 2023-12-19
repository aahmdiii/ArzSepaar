import React, { FC } from 'react';
import { ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import mobileVector from '@new-zion/assets/png/mobile.png';
import laptopVector from '@new-zion/assets/png/laptop.png';
import { useTranslation } from 'react-i18next';
import { ZionColor } from '@mui/material/styles/createPalette';

export interface ICardFooter {
  imageAddress: string;
  title: string;
  description: string;
}

export const CardFooter: FC<ICardFooter> = ({
  title,
  description,
  imageAddress,
}) => {
  return (
    <Box
      padding={2}
      display="flex"
      flexDirection="column"
      width={{ lg: '50%', xs: '100%' }}
    >
      <img src={imageAddress} width="100%" alt="image" />
      <Typography variant="largeBold">{title}</Typography>
      <Typography variant="smallMedium">{description}</Typography>
      <Typography
        variant="smallMedium"
        color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
      >
        21 April 2023
      </Typography>
    </Box>
  );
};

const FooterDashboard: FC = () => {
  const { t } = useTranslation();
  return (
    <Box mt={3}>
      <ZionBaseCard
        title={t('affiliate.dashboard.footerTitle')}
        description={t('affiliate.dashboard.footerDescription')}
      >
        <Box
          display="flex"
          gap={3}
          flexDirection={{ lg: 'row', xs: 'column' }}
          mt={3}
        >
          <CardFooter
            imageAddress={mobileVector}
            title={t('affiliate.dashboard.footerTitleFirst')}
            description={t('affiliate.dashboard.footerDescriptionFirst')}
          />
          <CardFooter
            imageAddress={laptopVector}
            title={t('affiliate.dashboard.footerTitleSecond')}
            description={t('affiliate.dashboard.footerDescriptionSecond')}
          />
        </Box>
      </ZionBaseCard>
    </Box>
  );
};

export default FooterDashboard;
