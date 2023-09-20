import React from 'react';
import { Box } from '@mui/material';
import ReactTooltip from 'react-tooltip';
import { CoinColorsName } from '../../../configs/consts';
import TooltipNetwork from './TooltipNetwork';

export default function BoxMultiPercentage({ data }) {
  const bar = (idx) => <TooltipNetwork index={idx} data={data} />;
  return (
    <Box
      sx={{
        display: 'flex',
        width: '100%',
        overflow: 'hidden',
        marginBottom: '20px',
        height: '40px',
        backgroundColor: 'baGray.secondary',
        borderRadius: '8px',
      }}
    >
      {data?.map((item, index) => (
        <>
          <Box
            sx={{ cursor: 'pointer' }}
            data-for="soclose"
            data-tip={index}
            key={item.currency + item.currency}
            style={{ width: `${item.percentage}%`, height: '100%', backgroundColor: CoinColorsName[item.currency] }}
          />
          <ReactTooltip
            style={{ borderRadius: '8px' }}
            id="soclose"
            getContent={(i) => bar(i)}
            place="bottom"
            effect="solid"
          />
        </>
      ))}
    </Box>
  );
}
