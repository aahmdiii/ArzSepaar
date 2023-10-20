import React, {FC, useState} from 'react';
import {ZionTab} from '@new-zion/theme-ui';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import { listTabsItem } from '../../core/constant';
import TabHeader from '@merchant/src/app/modules/invoice/pages/create-invoice/components/TabHeader';

const CreateInvoice:FC = () => {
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
        <TabHeader listItemTab={listTabsItem} val={url} callback={() => changeTab} />
        <Divider />
        <Outlet />
      </Box>
    </>
  )
}

export default CreateInvoice;
