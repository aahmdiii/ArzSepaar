import Box from '@mui/material/Box';
import React, {FC, useEffect, useState} from 'react';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import TabHeader from '@merchant/app/modules/payment-tools/core/components/TabHeader';
import {listTabsItem} from '@merchant/app/modules/payment-tools/core/constant';
import Divider from '@mui/material/Divider';

const InvoiceTools: FC = () => {
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (newValue: string) => {
    setUrl(newValue);
    navigate(`/payment-tools/${newValue}`);
  };

  useEffect(() => {
    if (location.pathname.split('/')[2])
      setUrl(location.pathname.split('/')[2])
    else setUrl('')
  }, [location.pathname]);

  return (
    <Box mb={4} mt={2}>
      <TabHeader listItemTab={listTabsItem} val={url} callback={(event) => changeTab(event)}/>
      <Divider/>
      <Box mt={2} mb={4}>
        <Outlet/>
      </Box>
    </Box>
  );
};

export default InvoiceTools;
