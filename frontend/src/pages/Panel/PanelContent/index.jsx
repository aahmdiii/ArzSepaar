import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import PanelContentTable from './PanelContentTable';
import {
  PROVIDER_PANEL_OPTIONS,
  PROVIDER_PANEL_SETTINGS_OPTIONS,
  PROVIDER_TRANSACTION_OPTIONS,
  PROVIDER_TRANSACTIONS_OPTIONS,
  PROVIDER_ANALYTICS_OPTIONS,
  PROVIDER_AFFILIATE_PROGRAM,
} from '../../../configs/consts';
import Footer from '../../../components/elements/MainFooter';
import { getStatistics } from '../../../apis';
import PanelContentSettings from './Settings';
import PanelContentAccount from './Account';
import PanelContentWithdraw from './Withdraw';
import styles from './index.module.scss';
import Wallet from '../Wallet';
import Analytics from '../Analytics';
import Affiliate from '../Affiliate';
import Start from '../Start';

export default function PanelContent({ selectedItem, typePanel }) {
  const [total, setTotal] = useState(0);
  const { defaultShop } = useSelector((state) => state.app);
  const getStatics = () => {
    getStatistics('balance').then((res) => {
      console.log(res, 'res');
      setTotal(0 || res?.balance);
    }).catch((e) => {
      console.log(e, 'error');
    });
  };

  useEffect(() => {
    getStatics();
  }, [defaultShop]);

  const [selectedTab, setSelectedTab] = useState(PROVIDER_TRANSACTION_OPTIONS[0].value);
  const [selectedAnalyticsTab,
    setSelectedAnalyticsTab] = useState(PROVIDER_ANALYTICS_OPTIONS[0].value);
  const [selectedTabTransaction,
    setSelectedTabTransaction] = useState(PROVIDER_TRANSACTIONS_OPTIONS[0].value);
  const [selectedAffiliate,
    setSelectedAffiliate] = useState(PROVIDER_AFFILIATE_PROGRAM[0].value);
  const [withdrawTab, setWithdrawTab] = useState(false);

  return (
    <div className={styles.container}>
      {selectedItem === PROVIDER_PANEL_OPTIONS[0].value && (
        <div className={styles.size}>
          <div className={styles.wrapperCustom}>
            <div className={styles.widgetWrapper}>
              <Start />
            </div>
          </div>
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_OPTIONS[1].value && (
        <div className={styles.size}>
          <div className={styles.wrapperCustom}>
            <div className={styles.widgetWrapper}>
              <Wallet />
            </div>
          </div>
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_OPTIONS[2].value && (
        <div className={styles.size}>
          {!withdrawTab && (
            <PanelContentTable
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              stateType={selectedItem}
              typePanel={typePanel}
            />
          )}
          {withdrawTab && (
            <PanelContentWithdraw
              title="Withdrawal"
              value={total}
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              stateType={selectedItem}
              setWithdrawTab={setWithdrawTab}
            />
          )}
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_OPTIONS[3].value && (
        <div className={styles.size}>
          <PanelContentTable
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
            stateType={selectedItem}
            typePanel={typePanel}
            selectedTabTransaction={selectedTabTransaction}
            setSelectedTabTransaction={setSelectedTabTransaction}
          />
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_OPTIONS[4].value && (
        <div className={styles.size}>
          <Analytics
            selectedTab={selectedAnalyticsTab}
            setSelectedTab={setSelectedAnalyticsTab}
          />
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_OPTIONS[5].value && (
        <div className={styles.size}>
          <Affiliate
            selectedTab={selectedAffiliate}
            setSelectedTab={setSelectedAffiliate}
          />
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_SETTINGS_OPTIONS[0].value && (
        <div className={styles.size}>
          <PanelContentSettings />
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_SETTINGS_OPTIONS[1].value && (
        <div className={styles.size}>
          <PanelContentAccount />
        </div>
      )}
      <Footer />
    </div>
  );
}
