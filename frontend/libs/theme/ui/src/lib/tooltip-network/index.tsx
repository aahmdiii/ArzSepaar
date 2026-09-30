import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IToolTip, ITooltipDivider } from './model';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import { currencyInfo } from '@new-arzsepaar/theme-ui';
import {getFormattedCurrencyLabel} from '../../../../../utils';

const TooltipDivider = styled(Divider)<ITooltipDivider>(({ theme, data, index }) => ({
  backgroundColor: currencyInfo[data[index]?.currency_name]?.color,
  width: '100%',
  marginTop: '5px',
}));
const TooltipNetwork: FC<IToolTip> = ({ data, index, currencyList }) => {
  return (
    <Box minWidth="50px">
      <Box display="flex" flexDirection="row" alignItems="center">
        <Box>
          <img src={currencyList[data[index]?.currency_name]?.img} alt="" style={{  width: '20px', height: '20px'  }}/>
        </Box>
        <Box textAlign="center">
          <Typography
            variant="xxSmallMedium"
            color={(theme) => theme.palette.tertiary.main}
            ml="10px"
            mt="5px"
          >
            {`${getFormattedCurrencyLabel(data[index])}`}
          </Typography>
        </Box>
      </Box>
      <TooltipDivider data={data} index={index} />
      <Box>
        <Box
          color={(theme) => (theme.palette.secondary as ArzSepaarColor)['500']}
          marginLeft="7px"
          mt="-5px"
        >
          <Typography variant="smallSemiBold">
            <pre>
              {`${data[index]?.amount}$${'  '}${data[
                index
              ]?.percentage.toLocaleString('US-en', {
                maximumFractionDigits: 0,
              })}%`}
            </pre>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

TooltipNetwork.displayName = 'TooltipNetwork';
export default TooltipNetwork;
