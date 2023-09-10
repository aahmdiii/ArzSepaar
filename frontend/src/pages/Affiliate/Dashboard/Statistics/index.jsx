import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Stack, Typography } from '@mui/material';
import Pagination from '@mui/material/Pagination';
import moment from 'moment/moment';
import styles from './index.module.scss';
import {
  GeneralSettings,
  PROVIDER_AFFILIATE_DASHBOARD,
} from '../../../../configs/consts';
import PanelContentTableTab from '../../../../components/PanelContentTableTab';
import Income from './Filter/Income';
import Referrals from './Filter/Referrals';
import { shopsApi } from '../../../../services/_shops';
import TableReferrals from './TableReferrals';
import TableDataIncome from './TableIncomes';
import { ReactComponent as NotFoundData } from '../../../../media/svg/not-found-data.svg';
import WithdrawalHistory from './Filter/WithdrawalHistory';
import TableWithdrawalHistory from './TableWithdrawalHistory';

export default function Statistics() {
  const { t } = useTranslation();
  const [date, setDate] = useState([{
    startDate: new Date(
      GeneralSettings.Analytics.ChartStartDate,
    ),
    endDate: new Date(
      GeneralSettings.Analytics.ChartEndDate,
    ),
    key: 'selection',
    color: 'var(--accent-color)',
  }]);

  const getStartDate = () => {
    if (date[0].startDate !== 'NaN') {
      return moment(date[0].startDate).format('YYYY-MM-DD');
    }
    return moment(date[0].endDate).format('YYYY-MM-DD');
  };
  const getEndDate = () => moment(date[0].endDate).format('YYYY-MM-DD');

  const [dateWithdrawal, setDateWithdrawal] = useState([{
    startDate: new Date(
      GeneralSettings.Analytics.ChartStartDate,
    ),
    endDate: new Date(
      GeneralSettings.Analytics.ChartEndDate,
    ),
    key: 'selection',
    color: 'var(--accent-color)',
  }]);

  const getStartDateWithdrawal = () => {
    if (dateWithdrawal[0].startDate !== 'NaN') {
      return moment(dateWithdrawal[0].startDate).toISOString();
    }
    return moment(dateWithdrawal[0].endDate).toISOString();
  };
  const getEndDateWithdrawal = () => moment(dateWithdrawal[0].endDate).format('YYYY-MM-DDT23:59:59.59');

  const [selectedTab, setSelectedTab] = useState(PROVIDER_AFFILIATE_DASHBOARD[0].value);
  const { defaultShop } = useSelector((state) => state.app);
  const [type] = useState('Provider');
  const [items] = useState(PROVIDER_AFFILIATE_DASHBOARD.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const [pageCount, setPageCount] = useState();
  const [page, setPage] = useState(1);
  const [pageCountReferral, setPageCountReferral] = useState();
  const [pageCountWithdrawal, setPageCountWithdrawal] = useState();
  const [inputValues, setInputValues] = useState({
    reference: '',
    email: '',
    level: 0,
    referralsEmail: '',
  });

  const [inputValuesWithdrawal, setInputValuesWithdrawal] = useState({
    reference: '',
    status: 0,
    address: '',
  });
  const [totalCount, setTotalCount] = useState(0);
  const [totalCountWithdrawal, setTotalCountWithdrawal] = useState(0);
  const [totalCountReferral, setTotalCountReferral] = useState(0);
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

  const {
    mutate: getWithdrawal,
    data: listWithdrawals,
    isLoading: withdrawalLoading,
  } = shopsApi.useGetAffiliateWithdrawal();

  const getIncomes = (
    limit,
    offset,
    reference,
    email,
    startDate,
    endDate,
  ) => {
    getIncome(
      {
        params: {
          reference__icontains: reference,
          email__icontains: email,
          limit,
          offset,
          since: startDate,
          until: endDate,
        },
      },
    );
  };
  const getWithdrawals = (
    limit,
    offset,
    reference,
    address,
    status,
    startDate,
    endDate,
  ) => {
    getWithdrawal(
      {
        params: {
          limit,
          offset,
          reference__icontains: reference,
          address__icontains: address,
          status,
          created_at__gt: startDate,
          created_at__lt: endDate,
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

  useEffect(() => {
    if (defaultShop) {
      getIncome();
      getReferral();
      getWithdrawal();
    }
  }, [defaultShop]);

  const filterApplyIncome = (
    reference,
    email,
    startDate,
    endDate,
  ) => {
    getIncomes(
      10,
      0,
      reference,
      email,
      startDate,
      endDate,
    );
  };

  const filterApplyWithdrawal = (
    reference,
    address,
    status,
    startDate,
    endDate,
  ) => {
    getWithdrawals(
      10,
      0,
      reference,
      address,
      status,
      startDate,
      endDate,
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
    getWithdrawals();
    setInputValues((prevInputValues) => ({
      ...prevInputValues,
      reference: '',
      email: '',
      level: 0,
      referralsEmail: '',
    }));
  }, [selectedTab]);
  useEffect(() => {
    if (listIncome) {
      setPageCount(Math.ceil(listIncome.data.count / 10));
      setTotalCount(listIncome?.data.count);
    }
  }, [listIncome]);
  useEffect(() => {
    if (listReferral) {
      setPageCountReferral(Math.ceil(listReferral.data.count / 10));
      setTotalCountReferral(listReferral.data.count);
    }
  }, [listReferral]);
  useEffect(() => {
    if (listWithdrawals) {
      setPageCountWithdrawal(Math.ceil(listWithdrawals.data.count / 10));
      setTotalCountWithdrawal(listWithdrawals.data.count);
    }
  }, [listWithdrawals]);
  const handleChangePage = (event, newPage) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getIncomes(
      limit,
      offset,
      getStartDate(),
      getEndDate(),
    );
    getReferrals(
      limit,
      offset,
    );
    getWithdrawals(
      limit,
      offset,
      getStartDateWithdrawal(),
      getEndDateWithdrawal(),
    );
    setPage(newPage);
  };

  const closeFilterIncome = (reference, email) => {
    if (
      inputValues[reference] !== ''
      || inputValues[email] !== ''
      || date.startDate !== GeneralSettings.InvoiceTools.TableResultsStartDate
      || date.endDate !== GeneralSettings.InvoiceTools.TableResultsEndDate
    ) {
      setDate([{
        startDate: new Date(
          GeneralSettings.Analytics.ChartStartDate,
        ),
        endDate: new Date(
          GeneralSettings.Analytics.ChartEndDate,
        ),
        key: 'selection',
        color: 'var(--accent-color)',
      }]);
      setInputValues({ [reference]: '', [email]: '' });
      filterApplyIncome('', '');
    }
  };
  const closeFilterReferral = (level, email) => {
    if (inputValues[level] !== '' || inputValues[email] !== '') {
      setInputValues({ [level]: 0, [email]: '' });
      filterApplyReferral('', '');
    }
  };
  const closeFilterWithdrawal = (reference, address, status) => {
    if (inputValuesWithdrawal[reference] !== ''
      || inputValuesWithdrawal[address] !== ''
      || inputValuesWithdrawal[status] !== ''
      || dateWithdrawal.startDate !== GeneralSettings.InvoiceTools.TableResultsStartDate
      || dateWithdrawal.endDate !== GeneralSettings.InvoiceTools.TableResultsEndDate
    ) {
      setDateWithdrawal([{
        startDate: new Date(
          GeneralSettings.Analytics.ChartStartDate,
        ),
        endDate: new Date(
          GeneralSettings.Analytics.ChartEndDate,
        ),
        key: 'selection',
        color: 'var(--accent-color)',
      }]);
      setInputValuesWithdrawal({ [reference]: '', [address]: '', [status]: 0 });
      filterApplyWithdrawal('', '', '');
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
              getStartDate(),
              getEndDate(),
            )}
            closeFilter={() => { closeFilterIncome('reference', 'email'); }}
            totalCount={totalCount}
            listIncomes={listIncome?.data.results}
            loading={incomeLoading}
            state={date}
            setState={setDate}
            getStartDate={getStartDate()}
            getEndDate={getEndDate()}
          />
          <div>
            <TableDataIncome listIncomes={listIncome?.data.results} />
            {listIncome?.data.count === 0 && !incomeLoading && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexDirection: 'column',
                }}
              >
                <NotFoundData style={{ width: '25%' }} />
                <Typography>{t('global.NotFoundData')}</Typography>
              </div>
            )}
          </div>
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
            totalCount={totalCountReferral}
            loading={referralLoading}
            getStartDate={getStartDate()}
            getEndDate={getEndDate()}
          />
          <TableReferrals listReferrals={listReferral?.data.results} />
          {listReferral?.data.count === 0 && !referralLoading && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
              }}
            >
              <NotFoundData style={{ width: '25%' }} />
              <Typography>{t('global.NotFoundData')}</Typography>
            </div>
          )}
        </>
      );
    }
    if (selectedTab === 'Withdrawal history') {
      return (
        <>
          <WithdrawalHistory
            totalCount={totalCountWithdrawal}
            inputValuesWithdrawal={inputValuesWithdrawal}
            setInputValuesWithdrawal={setInputValuesWithdrawal}
            url={() => filterApplyWithdrawal(
              inputValuesWithdrawal.reference,
              inputValuesWithdrawal.address,
              inputValuesWithdrawal.status,
              getStartDateWithdrawal(),
              getEndDateWithdrawal(),
            )}
            closeFilter={() => { closeFilterWithdrawal('reference', 'address', 'status'); }}
            loading={withdrawalLoading}
            state={dateWithdrawal}
            setState={setDateWithdrawal}
            getStartDate={getStartDateWithdrawal()}
            getEndDate={getEndDateWithdrawal()}
          />
          <TableWithdrawalHistory list={listWithdrawals?.data.results} />
          {listWithdrawals?.data.count === 0 && !withdrawalLoading && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
              }}
            >
              <NotFoundData style={{ width: '25%' }} />
              <Typography>{t('global.NotFoundData')}</Typography>
            </div>
          )}
        </>
      );
    }
  }

  function pagination() {
    if (selectedTab === `${t('affiliate.income')}` && listIncome?.data.results.length > 0 && !incomeLoading) {
      return (
        <Stack padding="10px">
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
        <Stack padding="10px">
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
    if (selectedTab === 'Withdrawal history' && listWithdrawals?.data.results.length > 0 && !withdrawalLoading) {
      return (
        <Stack padding="10px">
          <Pagination
            count={pageCountWithdrawal}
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
