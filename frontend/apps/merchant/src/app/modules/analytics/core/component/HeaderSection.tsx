import { FC } from 'react';
import Box from '@mui/material/Box';
import { WidgetCard } from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import Skeleton from '@mui/material/Skeleton';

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
            `${todayAmount} $`
          )}
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.week')}>
        <Typography variant="xLarge">
          {isLoading || weekAmount === undefined ? (
            <Skeleton />
          ) : (
            `${weekAmount} $`
          )}
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.month')}>
        <Typography variant="xLarge">
          {isLoading || monthAmount === undefined ? (
            <Skeleton />
          ) : (
            `${monthAmount} $`
          )}
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.allTimes')}>
        <Typography variant="xLarge">
          {isLoading || allTimesAmount === undefined ? (
            <Skeleton />
          ) : (
            `${allTimesAmount} $`
          )}
        </Typography>
      </WidgetCard>
    </Box>
  );
};

export default HeaderSection;
