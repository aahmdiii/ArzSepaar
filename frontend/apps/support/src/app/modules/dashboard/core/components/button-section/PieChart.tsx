import React, { FC } from 'react';
import ReactEcharts from 'echarts-for-react';
import { IDataCurrencyShares } from '@support/app/modules/dashboard/core/model';
import { currencyInfo } from '@new-arzsepaar/theme-ui';
import Skeleton from '@mui/material/Skeleton';

type PieChart = {
  dataCurrencyShares: IDataCurrencyShares[] | undefined;
};
const PieChart: FC<PieChart> = ({ dataCurrencyShares }) => {
  if (!dataCurrencyShares) {
    return <Skeleton variant="rectangular" height="300px" />;
  }
  const chartDataWithColors = dataCurrencyShares.map((share) => ({
    value: parseFloat(share.value),
    name: share.label,
    itemStyle: {
      color: currencyInfo[share.currency]?.color,
    },
  }));
  const option = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      top: '5%',
      left: 'center',
      show: false,
    },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center',
        },
        labelLine: {
          show: false,
        },
        data: chartDataWithColors,
      },
    ],
  };

  return <ReactEcharts option={option} style={{ height: '300px' }} />;
};

export default PieChart;
