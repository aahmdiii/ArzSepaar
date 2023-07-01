import React from 'react';
import PropTypes from 'prop-types';
import ReactEcharts from 'echarts-for-react';

export default function AreaChart({ xAxis, yAxis }) {
  const options = {
    grid: {
      show: true,
      width: '90%',
      height: '80%',
      top: '10%',
      left: '5%',
      position: 'center',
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
      splitNumber: 10,
      axisLabel: {
        formatter: '{value} $',
      },
      position: 'right',
    },
    series: [{
      position: 'center',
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
      style={{ height: '400px', width: '100%' }}
      className="chart"
    />
  );
}

AreaChart.propTypes = {
  xAxis: PropTypes.oneOfType([PropTypes.any]).isRequired,
  yAxis: PropTypes.oneOfType([PropTypes.any]).isRequired,
};
