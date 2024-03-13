import React, { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IToolTip } from './model';
import { ZionColor } from '@mui/material/styles/createPalette';
import SvgIcon from '@mui/material/SvgIcon';
import Divider from '@mui/material/Divider';
import { styled } from '@mui/material/styles';
import currencyInfo from '../../constant/currency-info';

const TooltipDivider = styled(Divider)<IToolTip>(({ theme, data, index }) => ({
  backgroundColor: currencyInfo[data[index]?.currency_name]['color'],
  width: '100%',
  marginTop: '5px',
}));
const TooltipNetwork: FC<IToolTip> = ({ data, index }) => {
  return (
    <Box minWidth="50px">
      <Box display="flex" flexDirection="row" alignItems="center">
        <Box display="flex">
          <Box>
            <img style={{ width: '24px', height: '24px' }} src={currencyInfo[data[index]?.currency_name].img} alt={data[index]?.currency_name} />
          </Box>
        </Box>
        <Box textAlign="center">
          <Typography
            variant="xxSmallMedium"
            color={(theme) => theme.palette.tertiary.main}
            ml="10px"
            mt="5px"
          >
            {`${data[index]?.currency_name}`}
          </Typography>
        </Box>
      </Box>
      <TooltipDivider data={data} index={index} />
      <Box>
        <Box
          color={(theme) => (theme.palette.secondary as ZionColor)['500']}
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
