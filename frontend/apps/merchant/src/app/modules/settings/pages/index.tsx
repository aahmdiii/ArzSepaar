import React, {FC, useEffect, useState} from 'react';
import {ArzSepaarTab} from '@new-arzsepaar/theme-ui';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import {listTabsItem} from '@merchant/app/modules/settings/core/constant';

const SettingPage:FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [url, setUrl] = useState(location.pathname.split('/')[2]);
  const changeTab = (newValue:string) =>
  {
    setUrl(newValue)
    navigate(`/settings/${newValue}`)
  }

  useEffect(() => {
    if (location.pathname.split('/')[2])
      setUrl(location.pathname.split('/')[2])
    else setUrl('')
  }, [location.pathname]);

  return (
    <>
      <Box paddingTop={3}>
        <Box paddingLeft={2}>
          <ArzSepaarTab listTabsItem={listTabsItem} callback={changeTab} value={url} />
        </Box>
        <Divider/>
      </Box>
      <Box>
        <Outlet />
      </Box>
    </>
  )
}

export default SettingPage;
