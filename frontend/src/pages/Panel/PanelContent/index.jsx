import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import PanelContentWidget from './PanelContentWidget';
import PanelContentTable from './PanelContentTable';
import {
  PROVIDER_PANEL_OPTIONS,
  PROVIDER_PANEL_SETTINGS_OPTIONS,
  PROVIDER_PANEL_SUB_OPTIONS,
  PROVIDER_TRANSACTION_OPTIONS,
  PROVIDER_TRANSACTIONS_OPTIONS,
  PROVIDER_ANALYTICS_OPTIONS,
} from '../../../configs/consts';
import Footer from '../../../components/elements/MainFooter';
import { getStatistics } from '../../../apis';
import PanelContentSettings from './PanelContentSettings';
import PanelContentAccount from './PanelContentAccount';
import PanelContentWithdraw from './PanelContentWithdraw';
import styles from './index.module.scss';
import Wallet from '../Wallet';
import Button from '../../../components/elements/Button';
import ArrowRight from '../../../media/svg/green-arrow-right.svg';
import Analytics from '../Analytics';

export default function PanelContent({ selectedItem, typePanel }) {
  const [total, setTotal] = useState(0);
  const { defaultShop } = useSelector((state) => state.app);

  useEffect(() => {
    // getStatistics('monthly-average').then((res) => {
    //   setMonthly(res.average);
    // });
    getStatistics('balance').then((res) => {
      setTotal(res?.balance || 0);
    });
  }, [defaultShop]);

  const [selectedTab, setSelectedTab] = useState(PROVIDER_TRANSACTION_OPTIONS[0].value);
  const [selectedAnalyticsTab,
    setSelectedAnalyticsTab] = useState(PROVIDER_ANALYTICS_OPTIONS[0].value);
  const [selectedTabTransaction,
    setSelectedTabTransaction] = useState(PROVIDER_TRANSACTIONS_OPTIONS[0].value);
  const [withdrawTab, setWithdrawTab] = useState(false);

  return (
    <div className={styles.container}>
      {selectedItem === PROVIDER_PANEL_OPTIONS[0].value && <div />}
      {selectedItem === PROVIDER_PANEL_OPTIONS[1].value && (
        <div className={styles.size}>
          <div className={styles.wrapperCustom}>
            <div className={styles.widgetWrapper}>
              <PanelContentWidget title="Available balance">
                <Button title="Withdrawal" style={{ padding: 1, marginTop: 5 }}>
                  <img className={styles.image} src={ArrowRight} alt="ArrowRight" />
                </Button>
              </PanelContentWidget>
              <div className={`${styles.widgetDivider} display-small-up`} />
              <PanelContentWidget title="Hedge fund">
                <Button
                  title="Settings"
                  style={{
                    padding: 0,
                    marginTop: 5,
                    fontsize: 12,
                  }}
                >
                  <img className={styles.image} src={ArrowRight} alt="ArrowRight" />
                </Button>
              </PanelContentWidget>
            </div>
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
      {selectedItem === PROVIDER_PANEL_SUB_OPTIONS[0].value && (
        <div className={styles.size}>
          Lang
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_SUB_OPTIONS[1].value && (
        <div className={styles.size}>
          API docs
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_SUB_OPTIONS[2].value && (
        <div className={styles.size}>
          Logout
        </div>
      )}
      <Footer />
    </div>
  );
}
