/* eslint-disable */
import PropTypes from 'prop-types';
import React from 'react';
import {Box, Drawer, Typography,} from '@mui/material';
import useResponsive from '../../hooks/useResponsive';
import Scrollbar from './scrollbar';
import NavSection from './nav-section';
import { navConfig } from './config';
import {ReactComponent as CloseMenu} from '../../media/svg/close-menu.svg';
import { ReactComponent as Logo } from '../../media/svg/logo.svg';
// ----------------------------------------------------------------------

const styleForContent = {
  height: 1,
  display: 'flex',
  flexDirection: 'column',
  '& .simplebar-content': {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f8fafc',
    overflow: 'hidden',
  },
};

export default function Nav({openNav, onCloseNav}) {
  let NAV_WIDTH = 261;
  const isDesktop = useResponsive('up', 'lg');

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
        <Box component={Typography} sx={{fontSize: '24px', fontWeight: '800'}}>
          <Logo />
        </Box>
        {!isDesktop && (
          <Box onClick={() => onCloseNav()}>
            <CloseMenu/>
          </Box>
        )}
      </Typography>
      <Box sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        placeContent: 'start',
        overflowY: 'auto',
      }}
      >
        <NavSection data={navConfig} other={{
          overflowY: 'auto', '&::-webkit-scrollbar': {
            display: "none"
          }
        }}/>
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
