import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, CircularProgress } from '@mui/material';
import ContainerBox from '../../../components/ContainerBox';
import useWindowDimensions from '../../../helpers/windowDimensions';
import Table from './Table';
import styles from './index.module.scss';
import { shopsApi } from '../../../services/_shops';

export default function Security() {
  const { t } = useTranslation();
  const changePassPage = () => {
    window.location.href = `${process.env.REACT_APP_AUTH}password_reset/`;
  };
  const tHead = [
    { item: 'created_at', title: `${t('global.date')}` },
    { item: 'ip_address', title: `${t('account.IP')}` },
    { item: 'location', title: `${t('account.location')}` },
    { item: 'status', title: `${t('global.status')}`, secondColor: 'success' },
  ];
  const tHeadFiltered = [
    { item: 'created_at', title: `${t('global.date')}` },
    { item: 'ip_address', title: `${t('account.IP')}` },
    { item: 'status', title: `${t('global.status')}`, secondColor: 'success' },
  ];
  const [tableHead, setTableHead] = useState(tHead);
  const { width } = useWindowDimensions();
  const [data, setData] = useState([]);
  useEffect(() => {
    if (width > 480) setTableHead(tHead);
    else setTableHead(tHeadFiltered);
  }, [width]);
  const { mutate: getSessions, isLoading: loading } = shopsApi.useGetSessions();
  useEffect(() => {
    getSessions({}, {
      onSuccess: (res) => {
        setData(res.data.results.map((i) => ({
          ...i,
          created_at: i.created_at.substring(0, 10),
          location: `${t('account.unknown')}`,
          status: `${t('account.successfulLogin')}`,
        })));
      },
    });
  }, []);
  return (
    <>
      <ContainerBox
        title={t('account.password')}
        subTitle={t('account.recommendToChangePassword')}
        id="password"
      >
        <Button variant="outlined" color="greenBtn" onClick={changePassPage}>
          {t('account.changePassword')}
        </Button>
      </ContainerBox>
      <div className={styles.sessions}>
        <ContainerBox className={styles.container} title={t('account.latestSessions')} subTitle={t('account.seeAllTheLatestLogins')} />
        <div className={styles.divider} />
        <Table tableHead={tableHead} list={data} />
        {loading && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              marginTop: '10px',
            }}
          >
            <CircularProgress />
          </div>
        )}
      </div>
    </>
  );
}
