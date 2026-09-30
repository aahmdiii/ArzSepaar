import { FC } from 'react';
import { MainContainer } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const SecurityTopSection: FC = () => {
  const { t } = useTranslation();
  return (
    <MainContainer>
      <Box borderRadius={4} mt={2} width="100%" paddingX={2} paddingBottom={2}>
        <Box display="flex" flexDirection="column" mb={2}>
          <Typography variant="xLarge">{t('global.password')}</Typography>
          <Typography
            variant="smallMedium"
            color={(theme) =>
              (theme.palette.primary as ArzSepaarColor)['contrastText']
            }
            sx={{ opacity: '0.6' }}
          >
            {t('account.security.description')}
          </Typography>
        </Box>
        <Button
          variant="outlined"
          href={`${import.meta.env.VITE_AUTH}password/change/`}
        >
          {t('global.changePass')}
        </Button>
      </Box>
    </MainContainer>
  );
};

export default SecurityTopSection;
