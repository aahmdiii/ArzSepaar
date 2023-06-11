import React, { useState } from 'react';
import {
  PROVIDER_PANEL_SUPPORT_OPTIONS, PROVIDER_TRANSACTION_OPTIONS,
} from '../../../configs/consts';
import Footer from '../../../components/elements/MainFooter';
import styles from './index.module.scss';
import PanelContentTable from '../../Panel/PanelContent/PanelContentTable';

export default function AdminPanel({ selectedItem, typePanel }) {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_TRANSACTION_OPTIONS[0].value);
  return (
    <div className={styles.container}>
      {selectedItem === PROVIDER_PANEL_SUPPORT_OPTIONS[0].value && (
        <div className={styles.size}>
          <PanelContentTable
            title="Invoices"
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
            support={selectedItem}
            typePanel={typePanel}
          />
        </div>
      )}
      <Footer />
    </div>
  );
}
