import React from 'react';
import { Box } from '@mui/material';
import { styled } from '@mui/material/styles';

export const StyledNavItemIcon = styled('div')({
  width: '32vw',
  height: '10px',
  color: '#e2e8f0',
  marginLeft: '10px',
  overflow: 'hodden',
});

export default function BoxPercentage({ percent, color }) {
  return (
    <StyledNavItemIcon>
      <Box height="100%" borderRadius="5px" sx={{ width: `${percent}%`, backgroundColor: color }} />
    </StyledNavItemIcon>
  );
}
