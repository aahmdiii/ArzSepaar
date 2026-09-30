import React, {FC, useEffect, useState} from 'react';
import HeaderSection from '@merchant/app/modules/analytics/core/component/HeaderSection';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import {ArzSepaarBaseCard, ArzSepaarTab} from '@new-arzsepaar/theme-ui';
import Divider from '@mui/material/Divider';
import {tabList} from '../core/constant';
import {useTranslation} from 'react-i18next';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {useMutation} from '@tanstack/react-query';
import {analyticsAPI} from '@merchant/app/modules/analytics/core/service';
import Box from '@mui/material/Box';

const Analytics: FC = () => {
  const location = useLocation();
  const {t} = useTranslation();
  const [url, setUrl] = useState(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (newValue: string) => {
    if (newValue === 'payment') {
      navigate(`/analytics/${newValue}/line`);
    } else {
      setUrl(newValue);
      navigate(`/analytics/${newValue}`);
    }
    setUrl(newValue);
  };
  const {currentShop} = useShopContext();
  const [summeryList, setSummeryList] = useState<any>();
  const {mutate: getTotalSummery, isLoading} =
    useMutation(analyticsAPI.useTotalSummery);

  useEffect(() => {
    getTotalSummery(
      {id: currentShop?.id},
      {
        onSuccess: ({data}) => {
          setSummeryList(data);
        }
      }
    );
  }, []);

  useEffect(() => {
    if (location.pathname.split('/')[2])
      setUrl(location.pathname.split('/')[2])
    else setUrl('')
  }, [location.pathname]);

  return (
    <>
      <HeaderSection
        monthAmount={summeryList?.last_month}
        todayAmount={summeryList?.today}
        allTimesAmount={summeryList?.all_time}
        weekAmount={summeryList?.last_week}
        isLoading={isLoading}
      />
      <Box mb={3}>
        <ArzSepaarBaseCard isLine={false} title="analytics.title" description="analytics.descriptionCard"
          moreDescription={t('analytics.moreDescribe')}>
          <ArzSepaarTab listTabsItem={tabList} value={url} callback={(newValue) => changeTab(newValue)}/>
          <Divider/>
          <Outlet/>
        </ArzSepaarBaseCard>
      </Box>
    </>
  );
};

export default Analytics;
