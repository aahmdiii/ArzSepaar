import React, { useState } from 'react';
import ReactEcharts from 'echarts-for-react';
import echarts from 'echarts/lib/echarts';
import worldMap from 'echarts/map/json/world.json';
import Box from '@mui/material/Box'; // Import the map data for the world

echarts.registerMap('world', worldMap);

const MapChart = () => {
  const [zoomLevel, setZoomLevel] = useState(1);
  const sampleData = [
    { name: 'China', value: [104.195397, 35.86166, 100] },
    { name: 'United States', value: [-99.9018, 37.7749, 80] },
    { name: 'India', value: [78.9629, 20.5937, 70] },
  ];

  const handleZoomIn = () => {
    setZoomLevel(zoomLevel + 1);
  };

  const handleZoomOut = () => {
    setZoomLevel(Math.max(1, zoomLevel - 1));
  };

  const option = {
    title: {
      left: 'center',
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}',
    },
    geo: {
      map: 'world',
      roam: false,
      zoom: zoomLevel,
      itemStyle: {
        emphasis: { label: { show: true }, areaColor: '#C9EECA' },
      },
      data: sampleData.map((item) => ({
        name: item.name,
        value: item.value,
        symbol: 'circle',
      })),
    },
    series: [
      {
        type: 'scatter',
        coordinateSystem: 'geo',
        data: sampleData.map((item) => ({
          name: item.name,
          value: item.value,
          symbol: 'circle',
          itemStyle: {
            color: '#09BA69',
          },
          emphasis: {
            label: {
              show: true,
              color: 'black',
            },
            itemStyle: {
              color: '#09BA69',
            },
          },
        })),
      },
    ],
  };

  return (
    <Box display="flex" alignItems="start">
      <Box display="flex" flexDirection="column" ml={2} mt={2}>
        <button onClick={handleZoomIn}>+</button>
        <button style={{ marginTop: '5px' }} onClick={handleZoomOut}>
          -
        </button>
      </Box>
      <ReactEcharts
        option={option}
        style={{ height: '325px', width: '100%' }}
        className="echarts-for-react"
      />
    </Box>
  );
};

export default MapChart;
