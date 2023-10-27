import React, {FC, useState} from 'react';
import HeaderSection from '@merchant/src/app/modules/analytics/core/component/HeaderSection';
import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import {ZionBaseCard, ZionTab} from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import FilterTab from '../core/component/FilterTab';
import {tabList} from '../core/constant';
import {useTranslation} from 'react-i18next';

const Analytics:FC = () => {
  const location = useLocation();
  const { t } = useTranslation();
  const [url, setUrl] = useState(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (event:React.SyntheticEvent, newValue:string) => {
    if(newValue === 'payment') {
      navigate(`/analytics/${newValue}/line`);
    } else {
      setUrl(newValue)
      navigate(`/analytics/${newValue}`);
    }
    setUrl(newValue)
  }

  return (
    <>
      <HeaderSection monthAmount={0} todayAmount={0} allTimesAmount={0} weekAmount={0} />
      <ZionBaseCard isLine={false} title="analytics.title" description="analytics.descriptionCard" moreDescription={t('analytics.moreDescribe')}>
        <ZionTab listTabsItem={tabList} value={url} callback={(event, newValue) => changeTab(event, newValue)} />
        <Divider/>
        <FilterTab totalAmount={0} callBack={(e) => console.log(e, 'e')} />
        <Outlet />
      </ZionBaseCard>
    </>
  )
}

export default Analytics;
