import React, { useState } from 'react';
import '../../styles/app.scss';
import { Provider as StoreProvider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistStore } from 'redux-persist';
import styles from './index.module.scss';
import PanelContent from './PanelContent';
import PanelContainer from './PanelContainer';
import PanelTopMenu from './PanelTopMenu';
import PanelSidebar from './PanelSidebar';
import MenuMobile from './MenuMobile';
import store from '../../redux/store';
import { PROVIDER_PANEL_OPTIONS } from '../../configs/consts';

export default function Panel() {
  const [selectedItem, setSelectedItem] = useState(PROVIDER_PANEL_OPTIONS[2].value);
  const [menuIsOpen, openMenu] = useState(false);
  const persistor = persistStore(store);
  return (
    <StoreProvider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PanelContainer className={styles.panelContainer}>
          <div className={styles.panelWrapper}>
            <PanelTopMenu
              selectedItem={selectedItem}
              setSelectedItem={setSelectedItem}
              menuStatus={menuIsOpen}
              openMenu={openMenu}
            />
            <div className={styles.customDiv}>
              <PanelSidebar selectedItem={selectedItem} setSelectedItem={setSelectedItem} />
              <PanelContent selectedItem={selectedItem} setSelectedItem={setSelectedItem} typePanel="mainPanel" />
            </div>
            <MenuMobile
              selectedItem={selectedItem}
              setSelectedItem={setSelectedItem}
              menuStatus={menuIsOpen}
              openMenu={openMenu}
            />
          </div>
        </PanelContainer>
      </PersistGate>
    </StoreProvider>
  );
}
