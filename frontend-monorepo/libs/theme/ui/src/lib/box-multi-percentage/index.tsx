import {FC} from 'react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import {CurrencyInfo} from '@merchant/src/core/constant/currency-info';
import TooltipNetwork from '../tooltip-network';
import {IBoxPercentage, IItemCoins} from './model';
import {ZionWrapper} from './styled';
import Divider from "@mui/material/Divider";

const BoxMultiPercentage: FC<IBoxPercentage> = ({data}) => {
  return (
    <ZionWrapper>
      {data?.map((item: IItemCoins, index: number) => (
        <Tooltip
          title={<TooltipNetwork index={index} data={data}/>}
          arrow
        >
          <Box
            key={item.currency + item.currency}
            sx={{
              width: `${item.percentage}%`,
              height: '100%', backgroundColor: CurrencyInfo[item.currency]['color'],
              cursor: 'pointer',
            }}
          />
        </Tooltip>
      ))}
    </ZionWrapper>
  );
}

export default BoxMultiPercentage;
