/* eslint-disable */
import PropTypes from 'prop-types';
import React, { useEffect } from 'react';
import {NavLink as RouterLink, useLocation} from 'react-router-dom';
import {
  Box, Button, Drawer, Stack, Typography,
} from '@mui/material';
import useResponsive from '../../hooks/useResponsive';
import Scrollbar from './scrollbar';
import NavSection from './nav-section';
import { navConfig, navConfigSetting } from './config';
import { ReactComponent as CloseMenu } from '../../media/svg/close-menu.svg';
import UserSidebarWidget from '../../pages/Panel/UserSidebarWidget';
// ----------------------------------------------------------------------
const NAV_WIDTH = 320;

const LangButton = {
  color: '#28D139',
  borderColor: '#28D139',
  borderRadius: 2.5,
  lineHeight: 1.1,
  fontSize: '12px',
  fontFamily:
    'Montserrat, -apple-system, BlinkMacSystemFont, \'Segoe UI\', \'Roboto\', \'Oxygen\', \'Ubuntu\', \'Cantarell\', \'Fira Sans\', \'Droid Sans\', \'Helvetica Neue\', sans-serif;',
  '&:hover': {
    borderColor: '#28D139',
    backgroundColor: 'transparent',
  },
};

const styleForContent = {
  height: 1,
  display: 'flex',
  flexDirection: 'column',
  '& .simplebar-content': {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f8fafc',
  },
};

export default function Nav({ openNav, onCloseNav }) {
  const { pathname } = useLocation();
  const isDesktop = useResponsive('up', 'lg');
  useEffect(() => {
    if (openNav) {
      onCloseNav();
    }
  }, [pathname]);

  const renderContent = (
    <Scrollbar
      sx={styleForContent}
    >
      <Typography
        component="div"
        sx={{
          fontSize: 'h4.fontSize',
          pt: 2,
          px: 2.5,
          display: 'inline-flex',
          fontWeight: 'bold',
          justifyContent: 'space-between',
        }}
      >
        <Box component={Typography} sx={{ fontSize: '24px', fontWeight: '800' }}>
          Zion
        </Box>
        { !isDesktop && (
          <Box onClick={() => onCloseNav()}>
            <CloseMenu />
          </Box>
        ) }
      </Typography>
      <Box sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        placeContent: 'start',
        overflowY: 'auto',
      }}
      >
      <NavSection data={navConfig} other={{ overflowY: 'auto', '&::-webkit-scrollbar': {
          display: "none"
        } }} />
      </Box>
      <Box sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        placeContent: 'end',
      }}
      >
        <Box sx={{ px: 2.5 }}>
          <UserSidebarWidget />
        </Box>
        <NavSection data={navConfigSetting} />
      </Box>

      <Box sx={{
        px: 2.5, pb: 3, borderTop: '1px solid #e5e7eb',
      }}
      >
        <Stack spacing={3} sx={{ pt: 2, borderRadius: 2, position: 'relative' }}>
          <Box>
            <Button
              gutterBottom
              variant="outlined"
              sx={LangButton}
            >
              English
            </Button>
          </Box>

          <Box>
            <Typography component={RouterLink} sx={{ textDecoration: 'unset', color: '#475569' }} to='/logout/' disableTypography>
              Log out
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Scrollbar>
  );

  return (
    <Box
      component="nav"
      sx={{
        flexShrink: { lg: 0 },
        width: { lg: NAV_WIDTH },
      }}
    >
      {isDesktop ? (
        <Drawer
          open
          variant="permanent"
          PaperProps={{
            sx: {
              width: NAV_WIDTH,
              bgcolor: 'background.default',
            },
          }}
        >
          {renderContent}
        </Drawer>
      ) : (
        <Drawer
          open={openNav}
          onClose={onCloseNav}
          anchor="bottom"
          ModalProps={{
            keepMounted: true,
          }}
        >
          {renderContent}
        </Drawer>
      )}
    </Box>
  );
}

Nav.propTypes = {
  openNav: PropTypes.bool.isRequired,
  onCloseNav: PropTypes.func.isRequired,
};
