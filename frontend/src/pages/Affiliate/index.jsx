import React, { useState } from 'react';
import styles from './index.module.scss';
import PanelContentTableTab from '../../components/elements/PanelContentTableTab';
import { PROVIDER_AFFILIATE_PROGRAM } from '../../configs/consts';
import Dashboard from './Dashboard';
import ReferralLinks from './ReferralLinks';

export default function Affiliate() {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_AFFILIATE_PROGRAM[0].value);
  const [type] = useState('Provider');
  const [items] = useState(PROVIDER_AFFILIATE_PROGRAM.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  return (
    <div className={styles.container}>
      <div className={styles.tabContainer}>
        <div className={styles.tabWrapper}>
          <PanelContentTableTab
            items={items}
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
          />
        </div>
      </div>
      {selectedTab === 'Dashboard' && <Dashboard />}
      {selectedTab === 'Referral links' && <ReferralLinks />}
    </div>
  );
}
