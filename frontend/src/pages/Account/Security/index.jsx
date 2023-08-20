import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import ContainerBox from '../../../components/ContainerBox';
import Table from './Table';
import styles from './index.module.scss';
import { shopsApi } from '../../../services/_shops';

export default function Security() {
  const { t } = useTranslation();
  const changePassPage = () => {
    window.location.href = `${process.env.REACT_APP_AUTH}password_reset/`;
  };
  const { mutate: getSessions, data: getSessionsData } = shopsApi.useGetSessions();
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
          {t('account.changePassword')}
        </Button>
      </ContainerBox>
      <div className={styles.sessions}>
        <ContainerBox className={styles.container} title={t('account.latestSessions')} subTitle={t('account.seeAllTheLatestLogins')} />
        <div className={styles.divider} />
        <Table list={getSessionsData?.data.results} />
      </div>
    </>
  );
}
