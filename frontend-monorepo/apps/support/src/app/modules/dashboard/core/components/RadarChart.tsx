import ReactEcharts from 'echarts-for-react';
import React, { FC } from 'react';
import { IDataPreliminaryShares } from '@support/app/modules/dashboard/core/model';

type Radar = {
  dataPreliminaryShares: IDataPreliminaryShares[] | undefined;
};

const RadarChart: FC<Radar> = ({ dataPreliminaryShares }) => {
  const radarData = dataPreliminaryShares?.map((share) =>
    Number(share.percentage)
  );
  const option = {
    legend: {
      data: ['Allocated Budget'],
    },
    radar: {
      indicator: dataPreliminaryShares?.map((share) => ({
        name: share.preliminary,
        max: Number(share.value),
      })),
    },
    tooltip: {
      show: true,
    },
    series: [
      {
        type: 'radar',
        areaStyle: {
          normal: {
            color: '#C9EECA',
            borderColor: '#00FF00',
          },
        },
        lineStyle: {
          normal: {
            color: '#09BA69',
          },
        },
        itemStyle: {
          normal: {
            borderColor: '#09BA69',
          },
        },
        toolbox: {
          // Add toolbox for zoom controls
          show: true,
          orient: 'vertical',
          left: 'right',
          top: 'center',
          feature: {
            dataZoom: {
              show: true,
              title: {
                zoom: 'Zoom In',
                back: 'Zoom Out',
              },
            },
          },
        },
        data: [
          {
            value: radarData,
          },
        ],
      },
    ],
  };
  return <ReactEcharts option={option} className="echarts-for-react" />;
};

export default RadarChart;
