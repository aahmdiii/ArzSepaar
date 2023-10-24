import React, {FC, useState} from 'react';
import {ZionTab} from '@new-zion/theme-ui';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import {listTabsItem} from 'apps/merchant/src/app/modules/settings/core/constant';

const SettingPage:FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [url, setUrl] = useState(location.pathname.split('/')[2]);
  const changeTab = (event:React.SyntheticEvent, newValue:string) =>
  {
    setUrl(newValue)
    navigate(`/settings/${newValue}`)
  }

  return (
    <>
      <Box paddingTop={3}>
        <Box paddingLeft={2}>
          <ZionTab listTabsItem={listTabsItem} callback={changeTab} value={url} />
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
