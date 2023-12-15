import React, { FC } from 'react';
import ReactEcharts from 'echarts-for-react';
import { IBar } from '@support/app/modules/dashboard/core/model';
import Skeleton from '@mui/material/Skeleton';

const BarChart: FC<IBar> = ({
  withdrawal,
  payment,
  createdAt,
  monthlyBalanceLoading,
}) => {
  if (monthlyBalanceLoading) {
    return <Skeleton variant="rectangular" height={300} />;
  }
  const data = {
    legendData: ['Category A', 'Category B'],
    xAxisData: createdAt,
    seriesData: [
      {
        type: 'bar',
        stack: 'stack',
        data: payment,
        barWidth: 8,
        itemStyle: {
          color: '#09BA69',
          normal: {
            color: '#09BA69',
          },
        },
      },
      {
        type: 'bar',
        stack: 'stack',
        data: withdrawal,
        barWidth: 8,
        itemStyle: {
          normal: {
            color: '#C9EECA',
          },
        },
      },
    ],
  };

  // ECharts option configuration
  const option = {
    legend: {
      data: data.legendData,
    },
    xAxis: {
      data: data.xAxisData,
    },
    yAxis: {},
    series: data.seriesData,
  };

  return <ReactEcharts option={option} style={{ height: '300px' }} />;
};

export default BarChart;
