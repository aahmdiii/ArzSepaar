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
        name: 'Payment',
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
        name: 'Withdrawal',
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
  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: function (params: any) {
        const category = params[0].axisValue;
        let tooltipContent = `${category}<br/>`;

        params.forEach((param: any) => {
          const seriesName = param.seriesName;
          const value = param.data;
          tooltipContent += `${seriesName}: ${value}<br/>`;
        });

        return tooltipContent;
      },
    },
    legend: {
      data: data.legendData,
    },
    xAxis: {
      data: data.xAxisData,
      inverse: true,
    },
    yAxis: {
      splitNumber: 5,
    },
    series: data.seriesData,
  };

  return <ReactEcharts option={option} style={{ height: '300px' }} />;
};

export default BarChart;
