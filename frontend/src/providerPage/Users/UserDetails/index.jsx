import React, { useState } from 'react';
import {
  Box,
  Button,
  Divider,
  Typography,
} from '@mui/material';
import { ContentPage } from '../../../components/Content';
import { PROVIDER_USER } from '../../../configs/consts';
import PanelContentTableTab from '../../../components/PanelContentTableTab';
import IpAddress from './IpAddress';
import { ReactComponent as ArrowLeft } from '../../../media/svg/arrow-left.svg';

export default function UserDetails({ setOpen }) {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_USER[0].value);
  const [type] = useState('Provider');
  const [items] = useState(PROVIDER_USER.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));

  return (
    <>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black">
          <ArrowLeft />
          <Typography variant="mediumSemiBold" onClick={() => setOpen(false)}>
            Back
          </Typography>
        </Button>
      </Box>
      <Box marginBottom="20px">
        <Divider />
      </Box>
      <ContentPage>
        <Box padding="20px">
          <Typography variant="xLarge" color="grayText.primary">
            Shop
          </Typography>
        </Box>
        <Box
          sx={{
            width: { xs: '93%', sm: '98%' },
            marginTop: { xs: 'auto', sm: '0' },
            display: 'flex',
            justifyContent: 'space-between',
            padding: '0 0.5rem 0 0',
          }}
        >
          <Box
            display="flex"
            sx={{ padding: { xs: '0 0.5rem', sm: '0 1.3rem' } }}
          >
            <PanelContentTableTab
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              items={items}
            />
          </Box>
          <Button variant="contained" size="small" sx={{ marginBottom: '10px', padding: '7px 40px' }}>
            <Typography variant="smallMedium" color="gray700.main">Add new</Typography>
          </Button>
        </Box>
        <Divider />
        {
          selectedTab === 'Ip-address' && (
            <IpAddress />
          )
        }
      </ContentPage>
    </>
  );
}
