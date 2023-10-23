import Box from '@mui/material/Box';
import React, {FC, useState} from 'react';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import TabHeader from '../core/components/TabHeader';
import {listTabsItemAffiliate} from '../core/constant';
import Divider from '@mui/material/Divider';

const Affiliate:FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    if (newValue === 'dashboard') {
      navigate(`/affiliate/${newValue}/income`);
    } else
      navigate(`/affiliate/${newValue}`);
  };

  return (
    <>
      <Box mb={4} mt={2}>
        <TabHeader listItemTab={listTabsItemAffiliate} val={url} callback={changeTab} />
        <Divider />
        <Box mt={2} mb={4}>
          <Outlet />
        </Box>
      </Box>
    </>
  )
}

export default Affiliate;
