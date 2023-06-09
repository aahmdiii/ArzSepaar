import React from 'react';
import ReactEcharts from 'echarts-for-react';

export default function BarChart({ xAxis, yAxis }) {
  const options = {
    tooltip: {},
    xAxis: {
      data: xAxis,
    },
    yAxis: {
      interval: 100,
      axisLabel: {
        formatter: '{value} $',
      },
      position: 'right',
    },
    series: [{
      name: 'Sales',
      type: 'bar',
      data: yAxis,
      barWidth: '10%',
      itemStyle: {
        barWidth: '4%',
        color: '#A5E6A7',
        borderType: 'dashed',
        barBorderRadius: [5, 5, 0, 0],
      },
    }],
  };
  return (
    <ReactEcharts
      option={options}
      style={{ height: '400px', width: '100%' }}
      className="chart"
    />
  );
}
