import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import styles from './index.module.scss';
import PanelContentWidget from '../../components/PanelContentWidget';
import PanelContentTableTab from '../../components/PanelContentTableTab';
import { PROVIDER_ANALYTICS_OPTIONS } from '../../configs/consts';
import { getNetworkPercentageAnalytics, getSummary, totalInvoices } from '../../apis';
import Search from './Search';
import Statistic from './Statistic';
import BoxMultiPercentage from './BoxMultiPercentage';
import TotalAmount from './TotalAmount';
import ChartComponent from './ChartCotainer';

export default function Analytics() {
  const [selectedTab, setSelectedTab] = useState(PROVIDER_ANALYTICS_OPTIONS[0].value);
  const [type] = useState('Provider');
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [today, setToday] = useState(0);
  const [lastWeek, setLastWeek] = useState(0);
  const [lastMonth, setLastMonth] = useState(0);
  const [typeUnit, setTypeUnit] = useState();
  const { defaultShop } = useSelector((state) => state.app);
  const [totalInvoice, setTotalInvoice] = useState([]);
  const [since, setSince] = useState();
  const [until, setUntil] = useState();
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
          <PanelContentWidget title="Today" value={today} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title="This week" value={lastWeek} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title="This month" value={lastMonth} />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget title="All time" value={total} />
        </div>
      </div>
      <div className={styles.bottomSection}>
        <div className={styles.textSection}>
          <span className={styles.title}>
            Income analysis
          </span>
          <div className={styles.information}>
            Here you can see detailed information about payments you received,
            you can filter it by certain period of time
            and switch between payment and currency statistics.
            <span>&nbsp;Reed more about analytics.</span>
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
