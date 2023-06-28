import React, { useState } from 'react';
import styles from './index.module.scss';
import { PROVIDER_AFFILIATE_DASHBOARD } from '../../../../configs/consts';
import PanelContentTableTab from '../../../../components/elements/PanelContentTableTab';
import Income from './Filter/Income';
import Referrals from './Filter/Referrals';
import WithdrawalHistory from './Filter/WithdrawalHistory';

export default function Statistics() {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_AFFILIATE_DASHBOARD[0].value);
  const [type] = useState('Provider');
  const [items] = useState(PROVIDER_AFFILIATE_DASHBOARD.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));

  function filter() {
    if (selectedTab === 'Income') {
      return (
        <Income />
      );
    }
    if (selectedTab === 'Referrals') {
      return (
        <Referrals />
      );
    }
    return <WithdrawalHistory />;
  }
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.title}>Statistics</div>
        <div className={styles.text}>
          Here you can see detailed information about you income from referrals,
          list of those users who had registered by your link and history of your withdrawals.
          <span>&nbsp;Reed more about this feature.</span>
        </div>
      </div>
      <div className={styles.tabContainer}>
        <div className={styles.tabWrapper}>
          <div className={styles.tab}>
            <PanelContentTableTab
              items={items}
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
            />
          </div>
        </div>
      </div>
      {filter()}
    </div>
  );
}
