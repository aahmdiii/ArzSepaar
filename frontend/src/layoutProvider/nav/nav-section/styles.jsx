import React from 'react';
import { styled } from '@mui/material/styles';
import { ListItemIcon, ListItemButton } from '@mui/material';

export const StyledNavItem = styled(
  // eslint-disable-next-line react/jsx-props-no-spreading
  (props) => <ListItemButton disableGutters {...props} />,
)(
  ({ theme }) => ({
    ...theme.typography.body2,
    height: 48,
    position: 'relative',
    textTransform: 'capitalize',
    color: theme.palette.text.secondary,
    borderRadius: theme.shape.borderRadius,
    padding: '30px 8px',
    overflow: 'hidden',

    '&:hover': {
      background: 'transparent',
    },
  }),
);

export const StyledNavItemIcon = styled(ListItemIcon)({
  minWidth: 40,
  width: 22,
  height: 22,
  color: 'inherit',
  display: 'flex',
});
