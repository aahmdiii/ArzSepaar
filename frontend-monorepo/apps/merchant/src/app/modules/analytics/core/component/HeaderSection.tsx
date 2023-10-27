import {FC} from 'react';
import Box from '@mui/material/Box';
import {WidgetCard} from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';


export interface IHeaderSection {
  todayAmount: string | number,
  weekAmount: string | number,
  monthAmount: string | number,
  allTimesAmount: string | number,
}

const HeaderSection:FC<IHeaderSection> = ({ todayAmount, allTimesAmount, weekAmount, monthAmount }) => {
  const { t } = useTranslation();
  return (
    <Box display="flex" gap={8} mt={3} flexWrap={{ xl: 'nowrap', xs: 'wrap' }}>
      <WidgetCard title={t('analytics.today')} >
        <Typography variant="xLarge">
          {todayAmount}
          $
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.week')} >
        <Typography variant="xLarge">
          {weekAmount}
          $
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.month')} >
        <Typography variant="xLarge">
          {monthAmount}
          $
        </Typography>
      </WidgetCard>
      <WidgetCard title={t('analytics.allTimes')} >
        <Typography variant="xLarge">
          {allTimesAmount}
          $
        </Typography>
      </WidgetCard>
    </Box>
  )
}

export default HeaderSection;
