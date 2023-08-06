import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Stack } from '@mui/material';
import Pagination from '@mui/material/Pagination';
import moment from 'moment/moment';
import styles from './index.module.scss';
import { PROVIDER_AFFILIATE_DASHBOARD } from '../../../../configs/consts';
import PanelContentTableTab from '../../../../components/PanelContentTableTab';
import Table from '../../../../components/CustomizedTable';
import { getAffiliateIncomes, getAffiliateReferrals } from '../../../../apis';
import Loading from '../../../../components/MuiLoading';
import Income from './Filter/Income';
import Referrals from './Filter/Referrals';

export default function Statistics() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(PROVIDER_AFFILIATE_DASHBOARD[0].value);
  const [type] = useState('Provider');
  const [items] = useState(PROVIDER_AFFILIATE_DASHBOARD.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const [incomes, setIncomes] = useState([]);
  const [referrals, setReferrals] = useState([]);
  const [rowsForMobile, setRowsForMobile] = useState();
  const [pageCount, setPageCount] = useState();
  const [page, setPage] = useState(1);
  const [pageCountReferral, setPageCountReferral] = useState();
  const [inputValues, setInputValues] = useState({
    reference: '',
    email: '',
    level: '',
    referralsEmail: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const getIncomes = (limit, offset) => {
    const data = [];
    setLoading(true);
    getAffiliateIncomes(
      inputValues.reference,
      inputValues.email,
      limit,
      offset,
    ).then((res) => {
      setIncomes(
        res?.results.map(
          (item) => ({
            Reference: item.reference,
            amount: item.estimated_amount,
            Date: moment.utc(new Date(item.created_at).toISOString()).format('D MMM YYYY, hh:mma'),
            Email: item.email,
          }),
        ),
      );
      setPageCount(Math.ceil(res.count / 10));
      setTotalCount(res.count);
    });
    setLoading(false);
    return data;
  };
  const getReferrals = (limit, offset) => {
    getAffiliateReferrals(
      inputValues.level,
      inputValues.referralsEmail,
      limit,
      offset,
    ).then((res) => {
      const referralsList = res?.results.map((item) => ({
        [t('global.level')]: item.level,
        [t('global.email')]: item.email,
        [t('affiliate.finishedTransactions')]: item.transaction_count,
        [t('affiliate.totalAmount')]: `${[item.total_amount]} USDT`,
      }));
      const dataForMobile = res?.results.map((item) => ({
        [t('global.email')]: item.email,
        [t('affiliate.finishedTransactions')]: item.transaction_count,
        [t('affiliate.totalAmount')]: `${[item.total_amount]} USDT`,
      }));
      setPageCountReferral(Math.ceil(res.count / 10));
      setReferrals(referralsList);
      setRowsForMobile(dataForMobile);
      setTotalCount(res.count);
    });
  };

  useEffect(() => {
    getReferrals();
    getIncomes();
  }, []);

  const handleChangePage = (event, newPage) => {
    setLoading(true);
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getIncomes(
      limit,
      offset,
    );
    getReferrals(
      limit,
      offset,
    );
    setPage(newPage);
  };
  const handleCloseIconIncome = (reference, order) => {
    const data = [];
    setLoading(true);
    getAffiliateIncomes(
      reference,
      order,
      10,
      0,
    ).then((res) => {
      setIncomes(
        res?.results.map(
          (item) => ({
            Reference: item.reference,
            amount: item.estimated_amount,
            Date: moment.utc(new Date(item.created_at).toISOString()).format('D MMM YYYY, hh:mma'),
            Email: item.email,
          }),
        ),
      );
      setPageCount(Math.ceil(res.count / 10));
      setTotalCount(res.count);
    });
    setLoading(false);
    return data;
  };
  const handleCloseIconReferrals = (reference, order) => {
    getAffiliateReferrals(
      reference,
      order,
      10,
      0,
    ).then((res) => {
      const referralsList = res?.results.map((item) => ({
        [t('global.level')]: item.level,
        [t('global.email')]: item.email,
        [t('affiliate.finishedTransactions')]: item.transaction_count,
        [t('affiliate.totalAmount')]: `${[item.total_amount]} USDT`,
      }));
      const dataForMobile = res?.results.map((item) => ({
        [t('global.email')]: item.email,
        [t('affiliate.finishedTransactions')]: item.transaction_count,
        [t('affiliate.totalAmount')]: `${[item.total_amount]} USDT`,
      }));
      setPageCountReferral(Math.ceil(res.count / 10));
      setReferrals(referralsList);
      setRowsForMobile(dataForMobile);
      setTotalCount(res.count);
    });
  };
  const closeFilter = (reference, order, closeFunc) => {
    if (inputValues[reference] !== '' || inputValues[order] !== '') {
      setInputValues({ [reference]: '', [order]: '' });
      closeFunc('', '');
    }
  };
  // eslint-disable-next-line consistent-return
  function filter() {
    if (selectedTab === 'Income') {
      return (
        <>
          <Income
            setInputValues={setInputValues}
            inputValues={inputValues}
            url={getIncomes}
            closeFilter={() => { closeFilter('reference', 'email', handleCloseIconIncome); }}
            totalCount={totalCount}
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
            closeFilter={() => { closeFilter('level', 'referralsEmail', handleCloseIconReferrals); }}
            totalCount={totalCount}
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

  function pagination() {
    if (selectedTab === 'Income' && incomes.length > 0 && !loading) {
      return (
        <Stack>
          <Pagination
            count={pageCount}
            page={page}
            shape="rounded"
            onChange={handleChangePage}
            size="small"
          />
        </Stack>
      );
    }
    if (selectedTab === 'Referrals' && referrals.length > 0 && !loading) {
      return (
        <Stack>
          <Pagination
            count={pageCountReferral}
            page={page}
            shape="rounded"
            onChange={handleChangePage}
            size="small"
          />
        </Stack>
      );
    }
    return null;
  }
  return (
    <>
      <div className={styles.container}>
        <div className={styles.wrapper}>
          <div className={styles.title}>{t('affiliate.statistics')}</div>
          <div className={styles.text}>
            {t('affiliate.incomeInfortaion')}
            <span>
              &nbsp;
              {t('affiliate.readMoreStatistics')}
            </span>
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
      {pagination()}
    </>
  );
}
