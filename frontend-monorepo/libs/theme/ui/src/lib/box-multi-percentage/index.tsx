import {FC} from 'react';
import Tooltip from '@mui/material/Tooltip';
import TooltipNetwork from '../tooltip-network';
import {IBoxPercentage, IData} from './model';
import {PercentBox, ZionWrapper} from './styled';

const BoxMultiPercentage: FC<IBoxPercentage> = ({data}) => {
  return (
    <ZionWrapper>
      {data?.map((item: IData, index: number) => (
        <Tooltip title={<TooltipNetwork index={index} data={data}/>} arrow>
          <PercentBox key={item.currency + item.currency} item={item}/>
        </Tooltip>
      ))}
    </ZionWrapper>
  );
};

export default BoxMultiPercentage;
