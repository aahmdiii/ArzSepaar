import React, { useState } from 'react';
import { ToastContainer } from 'react-toastify';
import { PROVIDER_SETTINGS_OPTIONS } from '../../configs/consts';
import GeneralSettings from './General';
import PanelContentTableTab from '../../components/PanelContentTableTab';
import PaymentsSettings from './Payments';
import CoinSettings from './CoinSettings';
import styles from './index.module.scss';
import AutoConvert from './AutoConvert';

export default function PanelContentSettings() {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(
    PROVIDER_SETTINGS_OPTIONS.filter((option) => option.type === type)
      .map((option) => option.value),
  );
  const [selectedTab, setSelectedTab] = useState(PROVIDER_SETTINGS_OPTIONS[0].value);
  return (
    <div className={styles.container}>
      <div className={styles.tabWrapper}>
        <PanelContentTableTab
          items={items || []}
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
        />
      </div>
      <div className={styles.contentWrapper}>
        {/* {selectedTab === 'Security' && <SettingsSecurity />} */}
        {selectedTab === 'General' && <GeneralSettings />}
        {selectedTab === 'Payments' && <PaymentsSettings />}
        {selectedTab === 'Auto Convert' && <AutoConvert />}
        {selectedTab === 'Coin Settings' && <CoinSettings />}
      </div>
      <ToastContainer className={styles.toastContainer} hideProgressBar closeButton={false} />
    </div>
  );
}
