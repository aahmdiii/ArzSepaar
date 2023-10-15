import {FC} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {CurrencyInfo} from '@merchant/src/core/constant/currency-info';
import {IToolTip} from './model';
import {ZionColor} from '@mui/material/styles/createPalette';
import SvgIcon from '@mui/material/SvgIcon';
import Divider from '@mui/material/Divider';

const TooltipNetwork: FC<IToolTip> = ({data, index}) => {
  return (
    <Box minWidth="50px">
      <Box display="flex" flexDirection="row" alignItems="center">
        <Box display="flex">
          <SvgIcon sx={{ width: '24px', height: '24px' }}>
            {CurrencyInfo[data[index]?.currency]['img']}
          </SvgIcon>
        </Box>
        <Box textAlign="center">
          <Typography
            variant="xxSmallMedium"
            color={(theme) => theme.palette.tertiary.main}
            ml="10px"
            mt="5px"
          >
            {`${data[index]?.currency} (${data[index]?.currency})`}
          </Typography>
        </Box>
      </Box>
      <Divider
        sx={{backgroundColor: CurrencyInfo[data[index]?.currency]['color'], width: '100%', mt:'5px'}}
      />
      <Box>
        <Box
          color={(theme) => (theme.palette.secondary as ZionColor)['500']}
          marginLeft="7px"
          mt="-5px"
        >
          <Typography
            variant="smallSemiBold"
          >
            <pre>
              {`${data[index]?.sum}$${'  '}${data[index]?.percentage.toLocaleString('US-en', {
                maximumFractionDigits: 0,
              })}%`}
            </pre>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
export default TooltipNetwork;
