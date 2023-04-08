import React, { useState } from 'react';
import { PROVIDER_SETTINGS_OPTIONS } from '../../../../configs/consts';
import SettingsNotifications from './SettingsNotifications';
import SettingsSecurity from './SettingsSecurity';
import SettingsShopSettings from './SettingsShopSettings';
import PanelContentTableTab from '../../../../components/elements/PanelContentTableTab';
import styles from './index.module.scss';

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
        {selectedTab === 'Security' && <SettingsSecurity />}
        {selectedTab === 'Notifications' && <SettingsNotifications />}
        {selectedTab === 'Shop settings' && <SettingsShopSettings />}
      </div>
    </div>
  );
}
