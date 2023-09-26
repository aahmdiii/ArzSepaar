import React, { useState } from 'react';
import { Box } from '@mui/material';
import { PROVIDER_ACCOUNTS_OPTIONS } from '../../configs/consts';
import General from './General';
import AccountShop from './Shops';
import PanelContentTableTab from '../../components/PanelContentTableTab';
import Security from './Security';

export default function PanelContentAccount() {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(
    PROVIDER_ACCOUNTS_OPTIONS.filter((option) => option.type === type)
      .map((option) => option.value),
  );
  const [selectedTab, setSelectedTab] = useState(PROVIDER_ACCOUNTS_OPTIONS[0].value);

  return (
    <Box width="100%">
      <Box display="flex" padding="0 1.5rem" width="calc(100% - 3rem)" marginTop="5px" borderBottom="1px solid #E5E7EB">
        <PanelContentTableTab
          items={items || []}
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
        />
      </Box>
      <Box display="flex" flexDirection="column" width="100%">
        {selectedTab === 'General' && <General />}
        {selectedTab === 'Security' && <Security />}
        {selectedTab === 'Shops' && <AccountShop />}
      </Box>
    </Box>
  );
}
