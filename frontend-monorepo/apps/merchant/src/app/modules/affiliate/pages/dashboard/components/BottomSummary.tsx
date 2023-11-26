import React, { FC } from 'react';
import Box from '@mui/material/Box';
import { WidgetCard } from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { IStatsData } from '../../../core/model';
import Skeleton from '@mui/material/Skeleton';

const BottomSummary: FC<IStatsData> = ({ statsData, isLoading }) => {
  const { t } = useTranslation();
  return (
    <Box
      display="flex"
      flexDirection={{ lg: 'row', xs: 'column' }}
      gap={4}
      justifyContent="space-between"
      my={3}
    >
      <Box width={{ lg: '33%', xs: '100%' }}>
        <WidgetCard title={t('affiliate.dashboard.totalReferral')}>
          <Typography variant="xLarge">
            {isLoading || statsData?.referral_count === undefined ? (
              <Skeleton variant="text" animation="wave" />
            ) : (
              statsData?.referral_count
            )}
          </Typography>
        </WidgetCard>
      </Box>
      <Box width={{ lg: '33%', xs: '100%' }}>
        <WidgetCard title={t('affiliate.dashboard.receiveIncome')}>
          <Typography variant="xLarge">
            {isLoading || statsData?.total === undefined ? (
              <Skeleton variant="text" animation="wave" />
            ) : (
              `${statsData?.total} $`
            )}
          </Typography>
        </WidgetCard>
      </Box>
      <Box width={{ lg: '33%', xs: '100%' }}>
        <WidgetCard
          title={t('affiliate.dashboard.expectedIncome')}
          tooltipText="Lorem Ipsum is simply dummy text of the printing and typesetting industry.
           Lorem Ipsum has been the industry's standard dummy text ever since the 1500s,
           when an unknown printer took a galley of type and scrambled it to make a type specimen book.
           It has survived not only five centuries, but also the leap into electronic typesetting,
           remaining essentially unchanged."
        >
          <Typography variant="xLarge">
            {isLoading || statsData?.expected === undefined ? (
              <Skeleton variant="text" animation="wave" />
            ) : (
              statsData?.expected
            )}
          </Typography>
        </WidgetCard>
      </Box>
    </Box>
  );
};

export default BottomSummary;
