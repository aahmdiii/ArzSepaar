import { FC } from 'react';
import Tooltip from '@mui/material/Tooltip';
import TooltipNetwork from '../tooltip-network';
import { IMultiPercentage, IData } from './model';
import { Percent, ZionWrapper } from './styled';

const MultiPercentage: FC<IMultiPercentage> = ({ data }) => {
  return (
    <ZionWrapper>
      {data?.map((item: IData, index: number) => (
        <Tooltip
          title={<TooltipNetwork index={index} data={data} />}
          arrow
          key={index}
        >
          <Percent
            percentage={item?.percentage}
            currencyName={item?.currency_name}
          />
        </Tooltip>
      ))}
    </ZionWrapper>
  );
};

MultiPercentage.displayName = 'MultiPercentage';
export default MultiPercentage;
