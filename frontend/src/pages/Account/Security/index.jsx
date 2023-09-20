import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';
import Pagination from '@mui/material/Pagination';
import ContainerBox from '../../../components/ContainerBox';
import Table from './Table';
import styles from './index.module.scss';
import { shopsApi } from '../../../services/_shops';
import { ReactComponent as NotFoundData } from '../../../media/svg/not-found-data.svg';

export default function Security() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState();
  const changePassPage = () => {
    window.location.href = `${process.env.REACT_APP_AUTH}password_reset/`;
  };
  const {
    mutate: getSessions,
    data: getSessionsData,
    isLoading: loading,
  } = shopsApi.useGetSessions();

  const session = (limit, offset) => {
    getSessions({
      params: {
        limit,
        offset,
      },
      onSuccess: (data) => {
        setPageCount(Math.ceil(data.data.count / 10));
      },
    });
  };
  useEffect(() => {
    session();
  }, []);
  const handleChangePage = (event, newPage) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getSessions({
      limit,
      offset,
    });
    setPage(newPage);
  };
  return (
    <>
      <ContainerBox
        title={t('account.password')}
        subTitle={<div style={{ opacity: '0.6' }}>{t('account.recommendToChangePassword')}</div>}
        id="password"
      >
        <Button sx={{ margin: '0' }} variant="outlined" color="greenBtn" onClick={changePassPage}>
          {
            loading
              ? <CircularProgress color="inherit" size={25} />
              : <Typography>{t('account.changePassword')}</Typography>
          }
        </Button>
      </ContainerBox>
      <div className={styles.sessions}>
        <ContainerBox
          className={styles.container}
          title={t('account.latestSessions')}
          subTitle={<div style={{ opacity: '0.6' }}>{t('account.seeAllTheLatestLogins')}</div>}
        />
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
      {getSessionsData?.data.count > 0 && !loading && (
        <Stack padding="10px">
          <Pagination
            count={pageCount}
            page={page}
            shape="rounded"
            onChange={handleChangePage}
            size="small"
          />
        </Stack>
      )}
    </>
  );
}
