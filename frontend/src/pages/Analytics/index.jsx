import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import moment from 'moment';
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
import Description from '../../components/Description';
import { ContentPage } from '../../components/Content';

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
      <Box>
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
      </Box>
    );
  }

  return (
    <Box width="100%">
      <Box width="100%" display="flex" justifyContent="space-between" sx={{ flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
        <Box sx={{ width: { xs: '100%', sm: '23%' }, marginTop: { xs: '10px', sm: '0' } }}>
          <PanelContentWidget
            title={t('analytics.today')}
            value={invoice?.data.today}
            loading={getInvoiceLoading}
          />
        </Box>
        <Box sx={{ width: { xs: '100%', sm: '23%' }, marginTop: { xs: '10px', sm: '0' } }}>
          <PanelContentWidget
            title={t('analytics.thisWeek')}
            value={invoice?.data.last_week}
            loading={getInvoiceLoading}
          />
        </Box>
        <Box sx={{ width: { xs: '100%', sm: '23%' }, marginTop: { xs: '10px', sm: '0' } }}>
          <PanelContentWidget
            title={t('analytics.thisMonth')}
            value={invoice?.data.last_month}
            loading={getInvoiceLoading}
          />
        </Box>
        <Box sx={{ width: { xs: '100%', sm: '23%' }, marginTop: { xs: '10px', sm: '0' } }}>
          <PanelContentWidget
            title={t('analytics.allTime')}
            value={invoice?.data.all_time}
            loading={getInvoiceLoading}
          />
        </Box>
      </Box>
      <ContentPage style={{ width: '100%', marginTop: '20px' }}>
        <Box padding="20px">
          <Typography variant="xLarge" color="grayText.primary">
            {t('analytics.incomeAnalysis')}
          </Typography>
          <Description
            explain={t('analytics.seeDetailedInformation')}
            help={t('analytics.readAboutAnalytics')}
          />
        </Box>
        <Box sx={{ width: { xs: '93%', sm: '100%' }, marginTop: { xs: 'auto', sm: '0' } }}>
          <Box
            display="flex"
            sx={{ padding: { xs: '0 0.5rem', sm: '0 1.3rem' }, borderBottom: '1px solid #E5E7EB' }}
          >
            <PanelContentTableTab
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
              items={items}
            />
          </Box>
        </Box>
        <Box width="calc(100% - 3rem)" padding="0 1.5rem" marginBottom="10px">
          {statistic()}
        </Box>
      </ContentPage>
    </Box>
  );
}
