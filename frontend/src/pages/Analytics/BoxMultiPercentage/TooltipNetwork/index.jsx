import React from 'react';
import { Box, Typography } from '@mui/material';
import { IMG } from '../../../../helpers/images';
import { CoinColorsName } from '../../../../configs/consts';

export default function TooltipNetwork({ data, index }) {
  return (
    <Box minWidth="50px">
      <Box display="flex" flexDirection="row">
        <img
          src={IMG[data[index]?.currency]}
          alt={data[index]?.currency}
          style={{ width: '24px', height: '24px', margin: 'auto 0' }}
        />
        <Typography variant="xxSmallMedium" color="grayText.gama" ml="10px" mt="5px">{`${data[index]?.currency} (${data[index]?.currency})`}</Typography>
      </Box>
      <Box
        width="100%"
        height="1px"
        mt="5px"
        style={{ backgroundColor: CoinColorsName[data[index]?.currency] }}
      />
      <Box>
        <Box variant="smallSemiBold" color="grayText.gamaTextLight" sx={{ marginTop: '-5px', marginLeft: '7px' }}>
          <pre>
            {`${data[index]?.sum}$${'  '}${data[index]?.percentage.toLocaleString('US-en', {
              maximumFractionDigits: 0,
            })}%`}
          </pre>
        </Box>
      </Box>
    </Box>
  );
}
