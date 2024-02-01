import React, {FC, useEffect, useState} from 'react';
import TabHeader from '@merchant/app/modules/account/core/components/TabHeadet';
import { listTabsItem } from '@merchant/app/modules/account/core/constant';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';

const Account: FC = () => {
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (newValue: string) => {
    setUrl(newValue);
    navigate(`/account/${newValue}`);
  };

  useEffect(() => {
    if (location.pathname.split('/')[2])
      setUrl(location.pathname.split('/')[2])
    else setUrl('')
  }, [location.pathname]);

  return (
    <Box mb={4} mt={2}>
      <TabHeader listItemTab={listTabsItem} val={url} callback={(event)=> changeTab(event)} />
      <Divider />
      <Box mt={3}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default Account;
