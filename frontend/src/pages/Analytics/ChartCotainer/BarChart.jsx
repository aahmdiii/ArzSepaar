import React from 'react';
import ReactEcharts from 'echarts-for-react';
import PropTypes from 'prop-types';

export default function BarChart({ xAxis, yAxis }) {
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
      name: yAxis,
      type: 'bar',
      data: yAxis,
      barWidth: '15px',
      itemStyle: {
        barWidth: '8%',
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

BarChart.propTypes = {
  xAxis: PropTypes.oneOfType([PropTypes.any]).isRequired,
  yAxis: PropTypes.oneOfType([PropTypes.any]).isRequired,
};
