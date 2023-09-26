import React, { useState } from 'react';
import { Box } from '@mui/material';
import { PROVIDER_SETTINGS_OPTIONS } from '../../configs/consts';
import GeneralSettings from './General';
import PanelContentTableTab from '../../components/PanelContentTableTab';
import PaymentsSettings from './Payments';
import CoinSettings from './CoinSettings';
import AutoConvert from './AutoConvert';

export default function PanelContentSettings() {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(
    PROVIDER_SETTINGS_OPTIONS.filter((option) => option.type === type)
      .map((option) => option.value),
  );
  const [selectedTab, setSelectedTab] = useState(PROVIDER_SETTINGS_OPTIONS[0].value);
  return (
    <Box width="100%">
      <Box
        display="flex"
        padding="0 1.5rem"
        width="calc(100% - 3rem)"
        marginBottom="5px"
        borderBottom="1px solid #E5E7EB"
        sx={{ overflowX: { xs: 'scroll', sm: 'hidden' }, '&::-webkit-scrollbar': { display: 'none' } }}
      >
        <PanelContentTableTab
          items={items || []}
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
        />
      </Box>
      <Box display="flex" flexDirection="column" width="100%">
        {/* {selectedTab === 'Security' && <SettingsSecurity />} */}
        {selectedTab === 'General' && <GeneralSettings />}
        {selectedTab === 'Payments' && <PaymentsSettings />}
        {selectedTab === 'Auto Convert' && <AutoConvert />}
        {selectedTab === 'Coin Settings' && <CoinSettings />}
      </Box>
    </Box>
  );
}
