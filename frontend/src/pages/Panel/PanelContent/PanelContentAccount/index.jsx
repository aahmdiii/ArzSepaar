import React, { useState } from 'react';
import { PROVIDER_ACCOUNTS_OPTIONS } from '../../../../configs/consts';
import General from './General';
import AccountShop from './AccountShop';
import PanelContentTableTab from '../../../../components/elements/PanelContentTableTab';
import styles from './index.module.scss';
import Security from './Security';

export default function PanelContentAccount() {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(
    PROVIDER_ACCOUNTS_OPTIONS.filter((option) => option.type === type)
      .map((option) => option.value),
  );
  const [selectedTab, setSelectedTab] = useState(PROVIDER_ACCOUNTS_OPTIONS[0].value);

  return (
    <div className={styles.accountSettingsContainer}>
      <div className={styles.tabsWrapper}>
        <PanelContentTableTab
          items={items || []}
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
        />
      </div>
      <div className={styles.tabsContentWrapper}>
        {selectedTab === 'General' && <General />}
        {selectedTab === 'Security' && <Security />}
        {selectedTab === 'Shops' && <AccountShop />}
      </div>
    </div>
  );
}
