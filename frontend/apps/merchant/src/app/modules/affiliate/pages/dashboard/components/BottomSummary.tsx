import React, { FC } from 'react';
import Box from '@mui/material/Box';
import { WidgetCard } from '@new-arzsepaar/theme-ui';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { IStatsData } from '../../../core/model';
import Skeleton from '@mui/material/Skeleton';
import {Separator} from '@new-arzsepaar/theme-ui';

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
              Separator(statsData?.referral_count)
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
              `${Separator(statsData?.total)} $`
            )}
          </Typography>
        </WidgetCard>
      </Box>
      <Box width={{ lg: '33%', xs: '100%' }}>
        <WidgetCard
          title={t('affiliate.dashboard.expectedIncome')}
          tooltipText={t('affiliate.dashboard.thisShowsHowMuch')}
        >
          <Typography variant="xLarge">
            {isLoading || statsData?.expected === undefined ? (
              <Skeleton variant="text" animation="wave" />
            ) : (
              `${Separator(statsData?.expected)} $`
            )}
          </Typography>
        </WidgetCard>
      </Box>
    </Box>
  );
};

export default BottomSummary;
