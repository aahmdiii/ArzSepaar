import React, { FC } from 'react';
import Box from '@mui/material/Box';
import { WidgetCard } from '@new-arzsepaar/theme-ui';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import Skeleton from '@mui/material/Skeleton';
import {Separator} from '@new-arzsepaar/theme-ui';

export interface IHeaderSection {
  todayAmount: string | number;
  weekAmount: string | number;
  monthAmount: string | number;
  allTimesAmount: string | number;
  isLoading: boolean;
}

const HeaderSection: FC<IHeaderSection> = ({
  todayAmount,
  allTimesAmount,
  weekAmount,
  monthAmount,
  isLoading,
}) => {
  const { t } = useTranslation();
  return (
    <Box display="flex" gap={4} mt={3} flexWrap={{ xl: 'nowrap', xs: 'wrap' }}>
      <WidgetCard title={t('analytics.today')}>
        <Typography variant="xLarge">
          {isLoading || todayAmount === undefined ? (
            <Skeleton />
          ) : (
            <Box display="flex">
              {Separator(todayAmount)}
              $
            </Box>
          )}
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.week')}>
        <Typography variant="xLarge">
          {isLoading || weekAmount === undefined ? (
            <Skeleton />
          ) : (
            <Box display="flex">
              {Separator(weekAmount)}
              $
            </Box>
          )}
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.month')}>
        <Typography variant="xLarge">
          {isLoading || monthAmount === undefined ? (
            <Skeleton />
          ) : (
            <Box display="flex">
              {Separator(monthAmount)}
              $
            </Box>
          )}
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.allTimes')}>
        <Typography variant="xLarge">
          {isLoading || allTimesAmount === undefined ? (
            <Skeleton />
          ) : (
            <Box display="flex">
              {Separator(allTimesAmount)}
              $
            </Box>
          )}
        </Typography>
      </WidgetCard>
    </Box>
  );
};

export default HeaderSection;
