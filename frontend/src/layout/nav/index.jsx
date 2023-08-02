/* eslint-disable */
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import React, {useEffect, useState} from 'react';
import {useLocation} from 'react-router-dom';
import {
  Box, Button, Drawer, Stack, Typography,
} from '@mui/material';
import useResponsive from '../../hooks/useResponsive';
import Scrollbar from './scrollbar';
import NavSection from './nav-section';
import {navConfig, navConfigSetting} from './config';
import {ReactComponent as CloseMenu} from '../../media/svg/close-menu.svg';
import UserSidebarWidget from '../../pages/Panel/UserSidebarWidget';
import {ReactComponent as ArrowLeft} from '../../media/svg/chevron-double-left.svg';
import {ReactComponent as ArrowRight} from '../../media/svg/chevron-double-right.svg';
import {ReactComponent as Language} from '../../media/svg/language.svg';
import {ReactComponent as LogOut} from '../../media/svg/log-out-left.svg';
// ----------------------------------------------------------------------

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
    overflow: 'hidden',
  },
};

export default function Nav({openNav, onCloseNav}) {
  let NAV_WIDTH = 320;
  const [close, setClose] = useState(false);
  const [language, setLanguage] = useState(false);
  let lng = "Russian";
  let value= 'english';
  if(language) {
    lng = "English";
  }
  if (lng==='Russian'){
    value='russian';
  }
  const {pathname} = useLocation();
  const isDesktop = useResponsive('up', 'lg');
  useEffect(() => {
    if (openNav) {
      onCloseNav();
    }
  }, [pathname]);
  if (close) {
    NAV_WIDTH = 68;
  }
  const { i18n } = useTranslation();
  function changeLanguage(e) {
    setLanguage(!language);
    i18n.changeLanguage(e.target.value);
  }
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
        <Box component={Typography} sx={ close ? {fontSize:'17px', fontWeight: 800} : {fontSize: '24px', fontWeight: '800'}}>
          Zion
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
        <NavSection close={close} data={navConfig} other={{
          overflowY: 'auto', '&::-webkit-scrollbar': {
            display: "none"
          }
        }}/>
      </Box>
      <Box sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        placeContent: 'end',
      }}
      >
        {close ? '' :
          <Box sx={{px: 2.5}}>
            <UserSidebarWidget/>
          </Box>
        }
        <NavSection data={navConfigSetting} close={close} />
      </Box>

      <Box sx={{
        px: 3, pb: 3, borderTop: '1px solid #e5e7eb',
      }}
      >
        <Stack spacing={3} sx={{pt: 2, borderRadius: 2, position: 'relative'}}>
          {close ?
            <Language width="22px" color="#475569" />:
            <Box>
              <Button
                gutterBottom
                variant="outlined"
                value={value}
                sx={LangButton}
                onClick={
                  changeLanguage
                }
              >
                {lng}
              </Button>
            </Box>
          }
          <Box sx={close ? {display: "block"} : {display: 'flex', justifyContent:'space-between', alignItems:'center'}}>
            {close ? <a href="/logout/" style={{textDecoration: 'unset', color: '#475569'}}><LogOut width="25px" /></a> :
              <a href="/logout/" style={{textDecoration: 'unset', color: '#475569'}}>
                <Typography variant="xxSmallMedium">
                  Log out
                </Typography>
              </a>
            }
            {close ?
              <button style={{ marginTop:'20px' }} onClick={() => setClose(!close)}>
                <ArrowRight width="20px" color="#475569"/>
              </button> :
              <Button variant="text" colorText="black" onClick={() => setClose(!close)}>
                <ArrowLeft width="20px" color="#475569"/>
              </Button>
            }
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
