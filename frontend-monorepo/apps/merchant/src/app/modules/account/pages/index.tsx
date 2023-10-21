import React, {FC, useState} from 'react';
import TabHeader from '@merchant/src/app/modules/account/core/components/TabHeadet';
import {listTabsItem} from '@merchant/src/app/modules/account/core/constant';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';


const Account:FC = () => {
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  console.log(url, 'url');
  const navigate = useNavigate();
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    navigate(`/account/${newValue}`);
  };

  return (
    <Box mb={4} mt={2}>
      <TabHeader listItemTab={listTabsItem} val={url} callback={changeTab} />
      <Divider />
      <Box mt={3}>
        <Outlet />
      </Box>
    </Box>
  )
}

export default Account;
