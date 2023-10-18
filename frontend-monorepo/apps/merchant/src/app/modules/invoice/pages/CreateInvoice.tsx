import React, {FC, useState} from 'react';
// import Payments from '@merchant/src/app/modules/invoice/pages/Payments';
import {ZionTab} from '@new-zion/theme-ui';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';

const CreateInvoice:FC<any> = () => {
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const listTabsItem = [
    {
      label: 'Payment Links',
      value: 'payment-link',
      isDisable: false,
    },
    {
      label: 'Donations',
      value: 'donations',
      isDisable: true,
    },
    {
      label: 'Subscriptions',
      value: 'subscriptions',
      isDisable: true,
    }
  ];
  const navigate = useNavigate();
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    navigate(`/invoice-tools/${newValue}`);
  };

  return (
    <>
      <Box mb={4} mt={2}>
        <Box paddingX={2}>
          <ZionTab listTabsItem={listTabsItem} value={url} callback={changeTab} />
        </Box>
        <Divider />
        <Outlet />
      </Box>
    </>
  )
}

export default CreateInvoice;
