import React, { useState } from 'react';
import styles from './index.module.scss';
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
        {selectedTab === 'Dashboard' && <Dashboard setOpenWithdrawal={setOpenWithdrawal} setSelectedTab={setSelectedTab} />}
        {selectedTab === 'Referral links' && <ReferralLinks />}
      </div>
    );
  };

  return (
    page()
  );
}
