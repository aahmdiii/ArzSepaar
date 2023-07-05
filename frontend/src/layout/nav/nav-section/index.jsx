import React from 'react';
// eslint-disable-next-line import/no-extraneous-dependencies
import PropTypes from 'prop-types';
import { NavLink as RouterLink } from 'react-router-dom';
import { Box, List, ListItemText } from '@mui/material';
import { StyledNavItem, StyledNavItemIcon } from './styles';
import SvgSelector from './svg-selector';

export default function NavSection({ data = [], other }) {
  return (
    <Box sx={other}>
      <List disablePadding sx={{ p: 2.5, paddingRight: 0 }}>
        {data.map((item) => (
          <NavItem key={item.title} item={item} />
        ))}
      </List>
    </Box>
  );
}

const ActiveNavBar = {
  textAlign: 'left',
  verticalAlign: 'middle',
  fontWeight: 500,
  fontSize: '16px',
  color: '#475569',
  fontFamily:
    'Montserrat, -apple-system, BlinkMacSystemFont, \'Segoe UI\', \'Roboto\', \'Oxygen\', \'Ubuntu\', \'Cantarell\', \'Fira Sans\', \'Droid Sans\', \'Helvetica Neue\', sans-serif;',
  '&.active': {
    color: '#65b567',
    fontWeight: '600',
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
  data: PropTypes.oneOfType([PropTypes.array]).isRequired,
  other: PropTypes.oneOfType([PropTypes.any]).isRequired,
};

NavItem.propTypes = {
  item: PropTypes.oneOfType([PropTypes.object]).isRequired,
};
