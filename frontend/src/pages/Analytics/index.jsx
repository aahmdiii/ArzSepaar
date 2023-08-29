import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import moment from 'moment';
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
  const {
    mutate: getInvoice,
    data: invoice,
    isLoading: getInvoiceLoading,
  } = shopsApi.useGetTotalInvoiceSummary();
  const [typeUnit, setTypeUnit] = useState('month');
  const { defaultShop } = useSelector((state) => state.app);
  const [totalInvoice, setTotalInvoice] = useState([]);
  const [since, setSince] = useState(moment().startOf('year').format('YYYY-MM-DD'));
  const [until, setUntil] = useState(moment().endOf('year').format('YYYY-MM-DD'));
  const [items] = useState(PROVIDER_ANALYTICS_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));

  const { mutate: getDayData } = shopsApi.useGetTotalInvoicesPerDay();
  const { mutate: getMonthData, isLoading: loading } = shopsApi.useGetTotalInvoicesPerMonth();
  const {
    mutate: getThePercentage,
    data: percentageData,
    isLoading: percentageLoading,
  } = shopsApi.useGetNetworkPercentageAnalytics();

  useEffect(() => {
    if (selectedTab !== 'Currency statistics') {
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
    } else {
      getThePercentage({
        params: {
          since,
          until,
        },
      });
    }
  }, [since, until, selectedTab, defaultShop]);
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

  useEffect(() => {
    if (defaultShop) {
      getThePercentage();
      getInvoice();
    }
  }, [defaultShop]);
  function statistic() {
    if (selectedTab === 'Currency statistics') {
      return (
        <>
          <Search setSince={setSince} setUntil={setUntil} setTypeUnit={setTypeUnit} />
          <TotalAmount data={percentageData?.data} loading={percentageLoading} />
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
              loading={loading}
            />
            )}
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.widgetWrapper}>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget
            title={t('analytics.today')}
            value={invoice?.data.today}
            loading={getInvoiceLoading}
          />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget
            title={t('analytics.thisWeek')}
            value={invoice?.data.last_week}
            loading={getInvoiceLoading}
          />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget
            title={t('analytics.thisMonth')}
            value={invoice?.data.last_month}
            loading={getInvoiceLoading}
          />
        </div>
        <div className={styles.widgetWrapperSize}>
          <PanelContentWidget
            title={t('analytics.allTime')}
            value={invoice?.data.all_time}
            loading={getInvoiceLoading}
          />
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
