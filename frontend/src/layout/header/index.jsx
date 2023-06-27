import React from 'react';
import PropTypes from 'prop-types';
// @mui
import { styled } from '@mui/material/styles';
import {
  AppBar, Button, IconButton, Toolbar, Typography,
} from '@mui/material';

import { ReactComponent as MenuBtn } from '../../media/svg/menu-button-black.svg';
import styles from '../../pages/Panel/PanelTopMenu/index.module.scss';

// ----------------------------------------------------------------------

const HEADER_MOBILE = 64;
const HEADER_DESKTOP = 92;

const StyledRoot = styled(AppBar)(({ theme }) => ({
  backgroundColor: '#F8FAFC',
  borderBottom: '1px solid #e5e7eb',
  fontWeight: 'bold',
  color: 'black',
  boxShadow: 'none',
  [theme.breakpoints.up('lg')]: {
    display: 'none',
  },
}));

const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  minHeight: HEADER_MOBILE,
  display: 'flex',
  justifyContent: 'space-between',
  padding: theme.spacing(0, 0, 0, 5),
  [theme.breakpoints.up('lg')]: {
    minHeight: HEADER_DESKTOP,
    padding: theme.spacing(0, 5),
  },
}));

// ----------------------------------------------------------------------

export default function Header({ onOpenNav }) {
  return (
    <StyledRoot>
      <StyledToolbar>
        <IconButton
          onClick={onOpenNav}
          sx={{
            mr: 1,
            color: 'text.primary',
            display: { lg: 'none' },
          }}
        />
        <div>
          <Typography variant="h5">
            DB Zion
          </Typography>
        </div>
        <Button onClick={onOpenNav} sx={{ width: '1/6', height: '50%' }}>
          <MenuBtn className={styles.menu} />
        </Button>
      </StyledToolbar>
    </StyledRoot>
  );
}

Header.propTypes = {
  onOpenNav: PropTypes.func,
};

Header.defaultProps = {
  onOpenNav: () => {},
};
