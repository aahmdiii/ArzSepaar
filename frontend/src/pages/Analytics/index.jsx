import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import styles from './index.module.scss';
import PanelContentWidget from '../../components/PanelContentWidget';
import PanelContentTableTab from '../../components/PanelContentTableTab';
import {
  PROVIDER_ANALYTICS_OPTIONS,
} from '../../configs/consts';
import Search from './Search';
import BoxMultiPercentage from './BoxMultiPercentage';
import TotalAmount from './TotalAmount';
import ChartComponent from './ChartCotainer';
import { shopsApi } from '../../services/_shops';
import TableStatistic from './TableStatistic';

export default function Analytics() {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_ANALYTICS_OPTIONS[0].value);
  const { t } = useTranslation();
  const [type] = useState('Provider');
  const { mutate: getInvoice, data: invoice } = shopsApi.useGetTotalInvoiceSummary();
  const [typeUnit, setTypeUnit] = useState('month');
  const { defaultShop } = useSelector((state) => state.app);
  const [totalInvoice, setTotalInvoice] = useState([]);
  const [since, setSince] = useState('');
  const [until, setUntil] = useState('');
  const [items] = useState(PROVIDER_ANALYTICS_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));

  const { mutate: getDayData } = shopsApi.useGetTotalInvoicesPerDay();
  const { mutate: getMonthData } = shopsApi.useGetTotalInvoicesPerMonth();
  const {
    mutate: getThePercentage,
    data: percentageData,
  } = shopsApi.useGetNetworkPercentageAnalytics();

  useEffect(() => {
    if (typeUnit === 'day') {
      getDayData({
        params: {
          since,
          until,
        },
      }, {
        onSuccess: (data) => {
          setTotalInvoice(data.data);
        },
      });
    } else {
      getMonthData({
        params: {
          since,
          until,
        },
      }, {
        onSuccess: (data) => {
          setTotalInvoice(data.data);
        },
      });
    }
  }, [since, until, selectedTab]);
  useEffect(() => {
    getInvoice();
    getMonthData({}, {
      onSuccess: (data) => {
        setTotalInvoice(data.data);
      },
    });
  }, []);

  useEffect(() => {
    getThePercentage({
      params: {
        since,
        until,
      },
    });
  }, [defaultShop, since, until, typeUnit]);
  function statistic() {
    if (selectedTab === 'Currency statistics') {
      return (
        <>
          <Search setSince={setSince} setUntil={setUntil} setTypeUnit={setTypeUnit} />
          <TotalAmount data={percentageData?.data} />
          <BoxMultiPercentage data={percentageData?.data} />
          <TableStatistic list={percentageData?.data} />
        </>
      );
    }
    return (
      <div>
        {totalInvoice
            && (
            <ChartComponent
              setSince={setSince}
              setUntil={setUntil}
              setTypeUnit={setTypeUnit}
              totalInvoice={totalInvoice}
            />
            )}
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.widgetWrapper}>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title={t('analytics.today')} value={invoice?.data.today} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title={t('analytics.thisWeek')} value={invoice?.data.last_week} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title={t('analytics.thisMonth')} value={invoice?.data.last_month} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title={t('analytics.allTime')} value={invoice?.data.all_time} />
        </div>
      </div>
      <div className={styles.bottomSection}>
        <div className={styles.textSection}>
          <span className={styles.title}>
            {t('analytics.incomeAnalysis')}
          </span>
          <div className={styles.information}>
            {t('analytics.seeDetailedInformation')}
            <span>
              &nbsp;
              {t('analytics.readAboutAnalytics')}
            </span>
          </div>
        </div>
        <div className={styles.tabContainer}>
          <div className={styles.tabWrapper}>
            <PanelContentTableTab
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              items={items}
            />
          </div>
        </div>
        <div className={styles.statistic}>
          {statistic()}
        </div>
      </div>
    </div>
  );
}
