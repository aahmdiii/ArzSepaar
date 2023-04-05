import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import PanelContentWidget from './PanelContentWidget';
import PanelContentTable from './PanelContentTable';
import {
  PROVIDER_PANEL_OPTIONS,
  PROVIDER_PANEL_SUB_OPTIONS,
  PROVIDER_TRANSACTION_OPTIONS,
} from '../../../configs/consts';
import Footer from '../../../components/elements/MainFooter';
import { getStatistics } from '../../../apis';
import PanelContentSettings from './PanelContentSettings';
import PanelContentAccount from './PanelContentAccount';
import PanelContentWithdraw from './PanelContentWithdraw';
import styles from './index.module.scss';

export default function PanelContent({ selectedItem }) {
  const [monthly, setMonthly] = useState(0);
  const [total, setTotal] = useState(0);
  const { defaultShop } = useSelector((state) => state.app);

  useEffect(() => {
    getStatistics('monthly-average').then((res) => {
      setMonthly(res.average);
    });
    getStatistics('balance').then((res) => {
      setTotal(res?.balance || 0);
    });
  }, [defaultShop]);

  const [selectedTab, setSelectedTab] = useState(PROVIDER_TRANSACTION_OPTIONS[0].value);
  const [withdrawTab, setWithdrawTab] = useState(false);

  return (
    <div className={styles.container}>
      {selectedItem === PROVIDER_PANEL_OPTIONS[0].value && <div />}
      {selectedItem === PROVIDER_PANEL_OPTIONS[1].value && (
        <div className={styles.size}>
          <div className={`${styles.widgetWrapperSingle} ${styles.size}`}>
            <PanelContentWidget
              title="Available Balance"
              value={total}
              currencyLocale="en-US"
              actionText="Withdraw"
              secValue={-1}
              setWithdrawTab={setWithdrawTab}
            />
          </div>
          {!withdrawTab && (
            <PanelContentTable
              title="Transaction history"
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              stateType={selectedItem}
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
      {selectedItem === PROVIDER_PANEL_OPTIONS[2].value && (
        <div className={styles.size}>
          <div className={styles.wrapperCustom}>
            <div className={styles.widgetWrapper}>
              <PanelContentWidget
                title="Total amount received"
                value={total}
                currencyLocale="en-US"
                secValue={-1}
                withMargin
              />
              <div className={`${styles.widgetDivider} display-small-up`} />
              <PanelContentWidget title="Average per month" value={monthly} currencyLocale="en-US" secValue={-1} />
            </div>
          </div>
          <PanelContentTable
            title="Income analysis"
            selectedTab={selectedTab}
            setSelectedTab={setSelectedTab}
            stateType={selectedItem}
          />
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_OPTIONS[3].value && (
        <div className={styles.size}>
          <PanelContentSettings />
        </div>
      )}
      {selectedItem === PROVIDER_PANEL_SUB_OPTIONS[0].value && (
        <div className={styles.size}>
          <PanelContentAccount />
        </div>
      )}
      <Footer />
    </div>
  );
}

PanelContent.propTypes = {
  selectedItem: PropTypes.string,
  setSelectedItem: PropTypes.func.isRequired,
};
