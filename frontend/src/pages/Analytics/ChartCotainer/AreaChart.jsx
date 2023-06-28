import React from 'react';
import ReactEcharts from 'echarts-for-react';

export default function AreaChart({ xAxis, yAxis }) {
  const options = {
    grid: {
      show: true,
    },
    tooltip: {
      backgroundColor: '#0F172A',
      textStyle: {
        color: '#E2E8F0',
      },
    },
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
      data: yAxis,
      name: yAxis,
      type: 'line',
      smooth: true,
      itemStyle: {
        color: '#65B567',
      },
      areaStyle: {
        color: '#65B567',
        opacity: 0.15,
        border: [1, 'solid', '#65B567'],
      },
    }],
  };
  return (
    <ReactEcharts
      option={options}
      style={{ height: '372px', width: '100%', border: '1px' }}
      className="chart"
    />
  );
}
