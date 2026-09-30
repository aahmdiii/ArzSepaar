import { FC } from 'react';
import Box from '@mui/material/Box';
import { ArzSepaarBaseCard, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import { useTranslation } from 'react-i18next';
import { optionData } from '@merchant/app/modules/settings/pages/general/core/constant';

const DefaultCurrency: FC = () => {
  const { t } = useTranslation();
  return (
    <Box mt={3}>
      <ArzSepaarBaseCard
        isLine={false}
        title={t('settings.general.defaultCurrency')}
        description={t('settings.general.defaultCurrencyDescription')}
        opacity="0.6"
      >
        <Box width={{ lg: '22%', xs: '100%' }} paddingBottom={3} paddingX={2}>
          <ArzSepaarSelect
            options={optionData}
            value="1"
            callback={() => console.log('Responsive')}
          />
        </Box>
      </ArzSepaarBaseCard>
    </Box>
  );
};

export default DefaultCurrency;
