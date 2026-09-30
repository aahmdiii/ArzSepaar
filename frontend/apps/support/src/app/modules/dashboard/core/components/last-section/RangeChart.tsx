import {
  PercentBox,
  ArzSepaarWrapper,
} from '@support/app/modules/dashboard/core/style';
import { FC } from 'react';

type RangeChart = {
  percent: number;
};
const RangeChart: FC<RangeChart> = ({ percent }) => {
  return (
    <ArzSepaarWrapper width="100%">
      <PercentBox percent={percent} />
    </ArzSepaarWrapper>
  );
};

export default RangeChart;
