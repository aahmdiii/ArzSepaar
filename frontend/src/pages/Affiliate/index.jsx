import React, { useState } from 'react';
import { Box } from '@mui/material';
import PanelContentTableTab from '../../components/PanelContentTableTab';
import { PROVIDER_AFFILIATE_PROGRAM } from '../../configs/consts';
import Dashboard from './Dashboard';
import ReferralLinks from './ReferralLinks';
import Withdrawal from './Dashboard/Withdrawal';

export default function Affiliate() {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_AFFILIATE_PROGRAM[0].value);
  const [type] = useState('Provider');
  const [openWithdrawal, setOpenWithdrawal] = useState(false);
  const [items] = useState(PROVIDER_AFFILIATE_PROGRAM.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));

  const page = () => {
    if (openWithdrawal) {
      return <Withdrawal setOpenWithdrawal={setOpenWithdrawal} />;
    }
    return (
      <Box width="100%">
        <Box
          display="flex"
          mb="5px"
          sx={{ padding: { xs: '0', sm: '0 1.5rem' }, borderBottom: '1px solid #E5E7EB' }}
        >
          <PanelContentTableTab
            items={items}
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
          />
        </Box>
        {selectedTab === 'Dashboard' && <Dashboard setOpenWithdrawal={setOpenWithdrawal} setSelectedTab={setSelectedTab} />}
        {selectedTab === 'Referral links' && <ReferralLinks />}
      </Box>
    );
  };

  return (
    page()
  );
}
