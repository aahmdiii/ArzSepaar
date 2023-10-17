import { ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useTranslation } from 'react-i18next';

export const ApiDocSections = () => {
  const { t } = useTranslation();
  return (
    <ZionBaseCard
      title="start.startReceiving"
      description="start.startReceivingDescription"
      isImage={false}
    >
      <Box paddingX="20px" paddingY="15px" display="flex" justifyContent="space-between" flexWrap="wrap">
        <Typography variant="mediumSemiBold">
          {t('start.apiDocumentation')}
        </Typography>
        <Box display="flex">
          <Button disabled>{t('global.download')}</Button>
          <Button variant="contained" disabled sx={{ color: 'white' }}>
            {t('start.seeDoc')}
          </Button>
        </Box>
      </Box>
    </ZionBaseCard>
  );
};
