import {
  PercentBox,
  ZionWrapper,
} from '@support/app/modules/dashboard/core/style';
import { FC } from 'react';

type RangeChart = {
  percent: number;
};
const RangeChart: FC<RangeChart> = ({ percent }) => {
  return (
    <ZionWrapper width="100%">
      <PercentBox percent={percent} />
    </ZionWrapper>
  );
};

export default RangeChart;
