import { FC } from 'react';
import { ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import {useTranslation} from 'react-i18next';

const TwoFactorAuthentication: FC = () => {
  const {t} = useTranslation();
  return (
    <Box mb={2}>
      <ArzSepaarBaseCard
        title={t('account.security.twoFactorAuthentication')}
        description={t('account.security.thisOptionWillMake')}
        isLine={false}
        opacity="0.6"
      >
        <Box padding="5px 20px 20px 20px">
          <Button variant="outlined" sx={{ marginTop: '0' }}>
            <Link href={`${import.meta.env.VITE_AUTH}setup/`} underline="none">
              {t('account.security.twoFactorAuthentication')}
            </Link>
          </Button>
        </Box>
      </ArzSepaarBaseCard>
    </Box>
  );
};

export default TwoFactorAuthentication;
