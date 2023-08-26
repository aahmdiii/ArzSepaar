import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, CircularProgress, Typography } from '@mui/material';
import ContainerBox from '../../../components/ContainerBox';
import Table from './Table';
import styles from './index.module.scss';
import { shopsApi } from '../../../services/_shops';
import { ReactComponent as NotFoundData } from '../../../media/svg/not-found-data.svg';

export default function Security() {
  const { t } = useTranslation();
  const changePassPage = () => {
    window.location.href = `${process.env.REACT_APP_AUTH}password_reset/`;
  };
  const {
    mutate: getSessions,
    data: getSessionsData,
    isLoading: loading,
  } = shopsApi.useGetSessions();
  useEffect(() => {
    getSessions();
  }, []);
  return (
    <>
      <ContainerBox
        title={t('account.password')}
        subTitle={t('account.recommendToChangePassword')}
        id="password"
      >
        <Button variant="outlined" color="greenBtn" onClick={changePassPage}>
          {
            loading
              ? <CircularProgress color="inherit" size={25} />
              : <Typography>{t('account.changePassword')}</Typography>
          }
        </Button>
      </ContainerBox>
      <div className={styles.sessions}>
        <ContainerBox className={styles.container} title={t('account.latestSessions')} subTitle={t('account.seeAllTheLatestLogins')} />
        <div className={styles.divider} />
        <Table list={getSessionsData?.data.results} />
        {getSessionsData?.data.count === 0 && !loading && (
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
