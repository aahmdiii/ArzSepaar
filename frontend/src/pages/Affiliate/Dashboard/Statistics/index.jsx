import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Stack } from '@mui/material';
import Pagination from '@mui/material/Pagination';
import styles from './index.module.scss';
import { PROVIDER_AFFILIATE_DASHBOARD } from '../../../../configs/consts';
import PanelContentTableTab from '../../../../components/PanelContentTableTab';
import Loading from '../../../../components/MuiLoading';
import Income from './Filter/Income';
import Referrals from './Filter/Referrals';
import { shopsApi } from '../../../../services/_shops';
import TableReferrals from './TableReferrals';
import TableDataIncome from './TableIncomes';

export default function Statistics() {
  const { t } = useTranslation();
  const [selectedTab, setSelectedTab] = useState(PROVIDER_AFFILIATE_DASHBOARD[0].value);
  const [type] = useState('Provider');
  const [items] = useState(PROVIDER_AFFILIATE_DASHBOARD.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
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
  const {
    mutate: getIncome,
    data: listIncome,
    isLoading: incomeLoading,
  } = shopsApi.useGetAffiliateIncomes();

  const {
    mutate: getReferral,
    data: listReferral,
    isLoading: referralLoading,
  } = shopsApi.useGetAffiliateReferrals();

  const getIncomes = (limit, offset, reference, email) => {
    getIncome(
      {
        params: {
          reference__icontains: reference,
          email__icontains: email,
          limit,
          offset,
        },
      },
    );
  };
  const getReferrals = (limit, offset, level, email) => {
    getReferral(
      {
        params: {
          level,
          email__icontains: email,
          limit,
          offset,
        },
      },
    );
  };

  const filterApplyIncome = (reference, email) => {
    getIncomes(
      10,
      0,
      reference,
      email,
    );
  };

  const filterApplyReferral = (level, email) => {
    getReferrals(
      10,
      0,
      level,
      email,
    );
  };
  useEffect(() => {
    getReferrals();
    getIncomes();
  }, []);
  useEffect(() => {
    if (listIncome) {
      setPageCount(Math.ceil(listIncome.data.count / 10));
      setTotalCount(listIncome?.data.count);
    }
  }, [listIncome]);
  useEffect(() => {
    if (listReferral) {
      setPageCountReferral(Math.ceil(listReferral.data.count / 10));
      setTotalCount(listReferral.data.count);
    }
  }, []);
  const handleChangePage = (event, newPage) => {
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

  const closeFilterIncome = (reference, email) => {
    if (inputValues[reference] !== '' || inputValues[email] !== '') {
      setInputValues({ [reference]: '', [email]: '' });
      filterApplyIncome('', '');
    }
  };
  const closeFilterReferral = (level, email) => {
    if (inputValues[level] !== '' || inputValues[email] !== '') {
      setInputValues({ [level]: '', [email]: '' });
      filterApplyReferral('', '');
    }
  };
  // eslint-disable-next-line consistent-return
  function filter() {
    if (selectedTab === `${t('affiliate.income')}`) {
      return (
        <>
          <Income
            setInputValues={setInputValues}
            inputValues={inputValues}
            url={() => filterApplyIncome(
              inputValues.reference,
              inputValues.email,
            )}
            closeFilter={() => { closeFilterIncome('reference', 'email'); }}
            totalCount={totalCount}
            listIncomes={listIncome?.data.results}
          />
          {incomeLoading ? <Loading /> : listIncome?.data.results.length > 0 && (
            <TableDataIncome listIncomes={listIncome?.data.results} />
          )}
        </>
      );
    }
    if (selectedTab === `${t('affiliate.referrals')}`) {
      return (
        <>
          <Referrals
            setInputValues={setInputValues}
            inputValues={inputValues}
            url={() => filterApplyReferral(
              inputValues.level,
              inputValues.referralsEmail,
            )}
            closeFilter={() => { closeFilterReferral('level', 'referralsEmail'); }}
            totalCount={totalCount}
          />
          {referralLoading ? <Loading /> : listReferral?.data.results.length > 0 && (
            <TableReferrals listReferrals={listReferral.data.results} />
          )}
        </>
      );
    }
  }

  function pagination() {
    if (selectedTab === `${t('affiliate.income')}` && listIncome?.data.results.length > 0 && !incomeLoading) {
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
    if (selectedTab === `${t('affiliate.referrals')}` && listReferral?.data.results.length > 0 && !incomeLoading) {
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
