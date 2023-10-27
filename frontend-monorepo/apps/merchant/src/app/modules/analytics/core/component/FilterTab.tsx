import React, {FC} from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import FilterDateCard from '../component/FilterDateCard';
import ChartTypeTab from '../component/ChartTypeTab';
import Typography from '@mui/material/Typography';
import {filterTab} from '../constant';
import {useTranslation} from 'react-i18next';
import {useLocation} from 'react-router-dom';

export interface IFilterTab {
  totalAmount: string | number,
  callBack: (e: string) => void
}

const FilterTab:FC<IFilterTab> = ({ totalAmount, callBack }) => {
  const location = useLocation();
  const pathName = location.pathname.split('/')[2];
  const { t } = useTranslation();
  return (
    <>
      <Box p={2} display="flex" flexDirection="column">
        <Box mb={3} pr={3} display="flex" flexWrap="wrap" justifyContent="space-between" alignItems="center">
          <Box display="flex" gap='5px' flexWrap="wrap">
            <Box>
              <TextField />
            </Box>
            {filterTab.map((item) => <FilterDateCard label={t(item.label)} value={item.value} activeButton={item.active} callback={callBack} />)}
          </Box>
          {pathName === 'payment' && <ChartTypeTab />}
        </Box>
        <Typography variant="xxSmallMedium" color="GrayText">
          {t('analytics.totalAmount')}
        </Typography>
        <Typography variant="xLarge">
          {totalAmount}
          $
        </Typography>
      </Box>
    </>
  )
}

export default FilterTab;
