import React, { useState } from 'react';
import '../../styles/app.scss';
import { Provider as StoreProvider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistStore } from 'redux-persist';
import styles from './index.module.scss';
import AdminPanel from './AdminPanel';
import PanelContainer from '../Panel/PanelContainer';
import Sidebar from './sidebar';
import store from '../../redux/store';
import { PROVIDER_PANEL_SUPPORT_OPTIONS } from '../../configs/consts';

export default function Support() {
  const [selectedItem, setSelectedItem] = useState(PROVIDER_PANEL_SUPPORT_OPTIONS[0].value);
  const persistor = persistStore(store);
  return (
    <StoreProvider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PanelContainer className={styles.panelContainer}>
          <div className={styles.panelWrapper}>
            <div className={styles.customDiv}>
              <Sidebar selectedItem={selectedItem} setSelectedItem={setSelectedItem} />
              <AdminPanel selectedItem={selectedItem} setSelectedItem={setSelectedItem} typePanel="support" />
            </div>
          </div>
        </PanelContainer>
      </PersistGate>
    </StoreProvider>
  );
}
