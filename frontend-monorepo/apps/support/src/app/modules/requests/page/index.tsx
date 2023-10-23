import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import {ZionBaseCard} from '@new-zion/theme-ui';
import {listTabsItem} from '../core/constant';
import Divider from '@mui/material/Divider';
import React, {useState} from 'react';
import TabHeader from '../core/component/TabHeader';

const RequestContainer = () => {
  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    navigate(`/requests/${newValue}`);
  };
  return (
    <ZionBaseCard isImage={false} title="Requests">
      <TabHeader listItemTab={listTabsItem} val={url} callback={changeTab}/>
      <Divider/>
      <Outlet/>
    </ZionBaseCard>
  );
}

export default RequestContainer;
