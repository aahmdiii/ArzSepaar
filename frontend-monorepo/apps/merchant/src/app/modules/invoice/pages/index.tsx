import Box from '@mui/material/Box';
import React, {FC, useState} from 'react';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import TabHeader from '@merchant/src/app/modules/invoice/core/components/TabHeader';
import {listTabsItem} from '@merchant/src/app/modules/invoice/core/constant';
import Divider from '@mui/material/Divider';

const InvoiceTools:FC = () => {
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    navigate(`/invoice-tools/${newValue}`);
  };

  return (
    <>
      <Box mb={4} mt={2}>
        <TabHeader listItemTab={listTabsItem} val={url} callback={changeTab} />
        <Divider />
        <Box mt={2} mb={4}>
          <Outlet />
        </Box>
      </Box>
    </>
  )
}

export default InvoiceTools;
