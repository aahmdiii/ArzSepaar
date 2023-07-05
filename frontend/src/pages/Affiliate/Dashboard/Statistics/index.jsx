import React, { useEffect, useState } from 'react';
import styles from './index.module.scss';
import { PROVIDER_AFFILIATE_DASHBOARD } from '../../../../configs/consts';
import PanelContentTableTab from '../../../../components/PanelContentTableTab';
import Table from '../../../../components/CustomizedTable';
import { getAffiliate } from '../../../../apis';
import Loading from '../../../../components/MuiLoading';

export default function Statistics() {
  const [loading, setLoading] = useState(true);
  const [IPC, setIPC] = useState(0);
  const [RPC, setRPC] = useState(0);
  const [selectedTab, setSelectedTab] = useState(PROVIDER_AFFILIATE_DASHBOARD[0].value);
  const [type] = useState('Provider');
  const [items] = useState(PROVIDER_AFFILIATE_DASHBOARD.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const [incomes, setIncomes] = useState();
  const [referrals, setReferrals] = useState();
  const [rowsForMobile, setRowsForMobile] = useState();

  const getAffiliateData = (section) => {
    const data = [];
    getAffiliate(section).then((res) => {
      if (section === 'incomes') {
        setIPC(Math.ceil(res.data.length / 8));
        setIncomes(
          res.data.map(
            (item) => ({
              amount: item.estimated_amount,
              referral: item.email,
            }),
          ),
        );
      }
      if (section === 'referrals') {
        setRPC(Math.ceil(res.data.length / 8));
        const referralsList = res.data.map((item) => ({
          level: item.level,
          email: item.email,
          'finished transactions': item.transaction_count,
          'total amount': `${[item.total_amount]} USDT`,
        }));
        const dataForMobile = res.data.map((item) => ({
          email: item.email,
          'finished transactions': item.transaction_count,
          'total amount': `${[item.total_amount]} USDT`,
        }));
        setReferrals(referralsList);
        setRowsForMobile(dataForMobile);
      }
    });
    setLoading(false);
    return data;
  };

  useEffect(() => {
    if (selectedTab === 'Income') getAffiliateData('incomes');
    if (selectedTab === 'Referrals') getAffiliateData('referrals');
  }, [selectedTab]);

  // eslint-disable-next-line consistent-return
  function filter() {
    if (selectedTab === 'Income') {
      return (
        <>
          {/* <Income /> */}
          <div className={styles.divider} />
          {loading ? <Loading /> : incomes?.length > 0 && (
            <Table
              rows={incomes}
              rowsForMobile={incomes}
              itemsPerPage={IPC}
            />
          )}
        </>
      );
    }
    if (selectedTab === 'Referrals') {
      return (
        <>
          {/* <ReferralsReferrals /> */}
          <div className={styles.divider} />
          {loading ? <Loading /> : referrals?.length > 0 && (
            <Table
              rows={referrals}
              rowsForMobile={rowsForMobile}
              itemsPerPage={RPC}
            />
          )}

        </>
      );
    }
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
