import React from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import PropTypes from 'prop-types';
import { NavLink as RouterLink } from 'react-router-dom';
// @mui
import { Box, List, ListItemText } from '@mui/material';
//
import { StyledNavItem, StyledNavItemIcon } from './styles';
import SvgSelector from './svg-selector';

// ----------------------------------------------------------------------

export default function NavSection({ data = [], other }) {
  return (
    // eslint-disable-next-line react/jsx-props-no-spreading
    <Box sx={other}>
      <List disablePadding sx={{ p: 2.5, paddingRight: 0 }}>
        {data.map((item) => (
          <NavItem key={item.title} item={item} />
        ))}
      </List>
    </Box>
  );
}

// ----------------------------------------------------------------------

const ActiveNavBar = {
  fontWeight: 'medium',
  fontSize: '1rem',
  textAlign: 'left',
  verticalAlign: 'middle',
  '&.active': {
    color: '#65b567',
    fontWeight: 'bold',
    '&.active::after': {
      content: "''",
      position: 'absolute',
      backgroundColor: '#65b567',
      right: 0,
      top: '10px',
      bottom: '10px',
      width: '8px',
      borderRadius: '8px 0 0 8px',
    },
  },
};

function NavItem({ item }) {
  const {
    title, path, icon, info,
  } = item;

  return (
    <StyledNavItem
      component={RouterLink}
      to={path}
      sx={ActiveNavBar}
    >
      <StyledNavItemIcon>
        {SvgSelector(icon)}
      </StyledNavItemIcon>
      <ListItemText
        disableTypography
        primary={title}
        sx={{
          paddingTop: 0.6,
        }}
      />

      {info && info}
    </StyledNavItem>
  );
}

NavSection.propTypes = {
  // eslint-disable-next-line react/forbid-prop-types,react/require-default-props
  data: PropTypes.array,
};

NavItem.propTypes = {
  // eslint-disable-next-line react/forbid-prop-types,react/require-default-props
  item: PropTypes.object,
};
