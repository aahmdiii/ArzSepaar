import {FC} from 'react';
import Box from '@mui/material/Box';
import {WidgetCard} from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';


const BottomSummary:FC = () => {
  const { t } = useTranslation();
  return (
    <Box display="flex" flexDirection={{ lg: 'row', xs: 'column' }} gap={4} justifyContent="space-between" my={3}>
      <Box width={{ lg: '33%', xs: '100%' }}>
        <WidgetCard title={t('affiliate.dashboard.totalReferral')}>
          <Typography variant="xLarge">
            0
          </Typography>
        </WidgetCard>
      </Box>
      <Box width={{ lg: '33%', xs: '100%' }}>
        <WidgetCard title={t('affiliate.dashboard.receiveIncome')}>
          <Typography variant="xLarge">
            0$
          </Typography>
        </WidgetCard>
      </Box>
      <Box width={{ lg: '33%', xs: '100%' }}>
        <WidgetCard title={t('affiliate.dashboard.expectedIncome')}>
          <Typography variant="xLarge">
            0
          </Typography>
        </WidgetCard>
      </Box>
    </Box>
  )
}

export default BottomSummary;
