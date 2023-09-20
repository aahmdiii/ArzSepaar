import React, { useState } from 'react';
import { styled } from '@mui/material/styles';
import { Box } from '@mui/material';
import {
  PROVIDER_TRANSACTIONS_OPTIONS,
} from '../../configs/consts';
import Transactions from './components/Transactions';
import PanelContentTableTab from '../../components/PanelContentTableTab';
import Payments from './Payment';
import Conversions from './Conversions';
import Withdrawals from './Withdrawals';

const StyledRoot = styled('div')({
  backgroundColor: 'white',
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
});
export default function Transaction() {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_TRANSACTIONS_OPTIONS[0].value);
  const [type] = useState('Provider');
  const [items] = useState(PROVIDER_TRANSACTIONS_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  return (
    <StyledRoot>
      <Box>
        <Transactions />
        <Box sx={{ width: { xs: '93%', sm: '100%' }, marginTop: { xs: 'auto', sm: '1.5rem' } }}>
          <Box
            display="flex"
            mb="5px"
            sx={{ padding: { xs: '0 0.5rem', sm: '0 1.3rem' }, borderBottom: '1px solid #E5E7EB' }}
          >
            <PanelContentTableTab
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              items={items}
              style={{ paddingBottom: '0' }}
            />
          </Box>
        </Box>
      </Box>
      { selectedTab === 'Payments' && (
        <Payments />
      )}
      { selectedTab === 'Conversions' && (
        <Conversions />
      )}
      { selectedTab === 'Withdrawals' && (
        <Withdrawals />
      )}
    </StyledRoot>
  );
}
