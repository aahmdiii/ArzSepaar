import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Skeleton } from '@mui/material';
import styles from './index.module.scss';

export default function Profile({
  title,
  text,
  ModalOpenHandler,
  data,
  id,
  loading,
}) {
  const { t } = useTranslation();
  let profileData = data;
  let edit = `${t('global.edit')}`;
  if (data === undefined || data === '' || data === ' ' || data === 'undefined undefined') {
    profileData = <div className={styles.noData}>{t('account.noData')}</div>;
  }
  if (profileData !== data) {
    edit = `${t('account.add')}`;
  }
  return (
    <>
      <div className={styles.title}>
        {title}
      </div>
      <div className={styles.text}>{text}</div>
      <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
        <div className={styles.settingTitle}>
          {loading ? <Skeleton variant="text" animation="wave" /> : profileData}
        </div>
      </div>
      <Button
        variant="text"
        size="small"
        onClick={ModalOpenHandler}
        id={id}
      >
        {edit}
      </Button>
    </>
  );
}
