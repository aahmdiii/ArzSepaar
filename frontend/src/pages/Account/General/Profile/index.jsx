import React from 'react';
import { Button } from '@mui/material';
import styles from './index.module.scss';

export default function Profile({
  title,
  text,
  ModalOpenHandler,
  data,
}) {
  let profileData = data;
  let edit = 'Edit';
  if (data === ' ') {
    profileData = <div className={styles.noData}>No data</div>;
  } else if (data === '') {
    profileData = <div className={styles.noData}>No data</div>;
  }
  if (profileData !== data) {
    edit = 'Add';
  }
  return (
    <>
      <div className={styles.title}>
        {title}
      </div>
      <div className={styles.text}>{text}</div>
      <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
        <div className={styles.settingTitle}>{profileData}</div>
      </div>
      <Button
        variant="text"
        size="small"
        onClick={ModalOpenHandler}
        id="nameButton"
      >
        {edit}
      </Button>
    </>
  );
}
