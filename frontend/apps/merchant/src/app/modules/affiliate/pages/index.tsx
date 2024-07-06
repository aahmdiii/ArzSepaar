import Box from '@mui/material/Box';
import React, {FC, useEffect, useState} from 'react';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import TabHeader from '../core/components/TabHeader';
import {listTabsItemAffiliate} from '../core/constant';
import Divider from '@mui/material/Divider';

const Affiliate: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const changeTab = (newValue: string) => {
    setUrl(newValue);
    if (newValue === '') {
      navigate(`/affiliate`);
    } else
      navigate(`/affiliate/${newValue}`);
  };

  useEffect(() => {
    if (location.pathname.split('/')[2] && location.pathname.split('/')[2] === 'referral-links')
      setUrl(location.pathname.split('/')[2])
    else setUrl('')
  }, [location]);

  return (
    <Box mt={2}>
      <TabHeader listItemTab={listTabsItemAffiliate} val={url} callback={(event) => changeTab(event)}/>
      <Divider/>
      <Box mt={2} mb={4}>
        <Outlet/>
      </Box>
    </Box>
  )
}

export default Affiliate;
