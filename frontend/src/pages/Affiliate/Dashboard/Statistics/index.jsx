import React, { useEffect, useState } from 'react';
import styles from './index.module.scss';
import { PROVIDER_AFFILIATE_DASHBOARD } from '../../../../configs/consts';
import PanelContentTableTab from '../../../../components/PanelContentTableTab';
import Table from '../../../../components/CustomizedTable';
import { getAffiliateIncomes, getAffiliateReferrals } from '../../../../apis';
import Loading from '../../../../components/MuiLoading';
import Income from './Filter/Income';
import Referrals from './Filter/Referrals';

export default function Statistics() {
  const [loading, setLoading] = useState(true);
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
  const [inputValues, setInputValues] = useState({
    reference: '',
    estimatedAmount: '',
    email: '',
    level: '',
    referralsEmail: '',
  });
  const getIncomes = () => {
    const data = [];
    getAffiliateIncomes(
      inputValues.reference,
      inputValues.estimatedAmount,
      inputValues.email.toLowerCase(),
    ).then((res) => {
      setIncomes(
        res.data.map(
          (item) => ({
            Reference: item.reference,
            amount: item.estimated_amount,
            Date: item.created_at,
            Email: item.email,
          }),
        ),
      );
    });
    setLoading(false);
    return data;
  };

  const getReferrals = () => {
    getAffiliateReferrals(
      inputValues.level,
      inputValues.referralsEmail.toLowerCase(),
    ).then((res) => {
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
    });
  };

  useEffect(() => {
    getReferrals();
    getIncomes();
  }, []);

  // eslint-disable-next-line consistent-return
  function filter() {
    if (selectedTab === 'Income') {
      return (
        <>
          <Income
            setInputValues={setInputValues}
            inputValues={inputValues}
            url={getIncomes}
          />
          {loading ? <Loading /> : incomes?.length > 0 && (
            <Table
              rows={incomes}
              rowsForMobile={incomes}
              itemsPerPage={10}
            />
          )}
        </>
      );
    }
    if (selectedTab === 'Referrals') {
      return (
        <>
          <Referrals
            setInputValues={setInputValues}
            inputValues={inputValues}
            url={getReferrals}
          />
          {loading ? <Loading /> : referrals?.length > 0 && (
            <Table
              rows={referrals}
              rowsForMobile={rowsForMobile}
              itemsPerPage={10}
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
