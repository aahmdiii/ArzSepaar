import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import styles from './index.module.scss';
import PanelContentWidget from '../../components/PanelContentWidget';
import PanelContentTableTab from '../../components/PanelContentTableTab';
import {
  PROVIDER_ANALYTICS_OPTIONS,
} from '../../configs/consts';
import {
  getNetworkPercentageAnalytics,
  getSummary,
  totalInvoices,
} from '../../apis';
import Search from './Search';
import Statistic from './Statistic';
import BoxMultiPercentage from './BoxMultiPercentage';
import TotalAmount from './TotalAmount';
import ChartComponent from './ChartCotainer';

export default function Analytics() {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_ANALYTICS_OPTIONS[0].value);
  const { t } = useTranslation();
  const [type] = useState('Provider');
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [today, setToday] = useState(0);
  const [lastWeek, setLastWeek] = useState(0);
  const [lastMonth, setLastMonth] = useState(0);
  const [typeUnit, setTypeUnit] = useState('day');
  const { defaultShop } = useSelector((state) => state.app);
  const [totalInvoice, setTotalInvoice] = useState([]);
  const [since, setSince] = useState('');
  const [until, setUntil] = useState('');
  const [items] = useState(PROVIDER_ANALYTICS_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  useEffect(() => {
    totalInvoices(
      since,
      until,
      typeUnit,
    ).then((res) => {
      setTotalInvoice(res);
    });
  }, [since, until, selectedTab]);
  useEffect(() => {
    getSummary().then((res) => {
      setTotal(res.all_time);
      setLastWeek(res.last_week);
      setToday(res.today);
      setLastMonth(res.last_month);
    });
  }, []);

  useEffect(() => {
    getNetworkPercentageAnalytics(
      since,
      until,
      typeUnit,
    ).then((res) => {
      setData(res);
    });
  }, [defaultShop, since, until, typeUnit]);

  function statistic() {
    if (selectedTab === 'Currency statistics') {
      return (
        <>
          <Search setSince={setSince} setUntil={setUntil} setTypeUnit={setTypeUnit} />
          <TotalAmount data={data} />
          <BoxMultiPercentage data={data} />
          <Statistic data={data} />
        </>
      );
    }
    return (
      <div>
        <ChartComponent
          setSince={setSince}
          setUntil={setUntil}
          setTypeUnit={setTypeUnit}
          totalInvoice={totalInvoice}
        />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.widgetWrapper}>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title={t('analytics.today')} value={today} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title={t('analytics.thisWeek')} value={lastWeek} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title={t('analytics.thisMonth')} value={lastMonth} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title={t('analytics.allTime')} value={total} />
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
