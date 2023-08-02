import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, TextField } from '@mui/material';
import styles from './index.module.scss';
import { ReactComponent as Telegram } from '../../../media/svg/telegram.svg';
import { ReactComponent as Whatsapp } from '../../../media/svg/whatsapp.svg';
import { ReactComponent as Phone } from '../../../media/svg/phone.svg';
import { ReactComponent as Letter } from '../../../media/svg/letter.svg';

export default function Contact() {
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.top}>
          <span className={styles.title}>
            {t('start.contact')}
          </span>
          <span className={styles.topText}>
            {t('start.StillHaveSomeQuestions')}
          </span>
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.left}>
          <div className={styles.bottomTitle}>
            {t('start.SendRequest')}
          </div>
          <TextField placeholder={t('start.YourName')} />
          <TextField placeholder={t('start.PhoneNumber')} marginTop="12px" sx={{ mt: 2 }} />
          <Button variant="contained" color="greenBtn" disabled size="large">
            {t('start.Send')}
          </Button>
        </div>
        <div className={styles.right}>
          <div className={styles.bottomTitle}>
            {t('start.otherOptions')}
          </div>
          <div className={styles.socialMedia}>
            <div className={styles.social}>
              <Telegram className={styles.telegram} />
              <div className={styles.word}>
                {t('start.Telegram')}
              </div>
            </div>
            <div className={styles.social}>
              <Whatsapp className={styles.telegram} />
              <div className={styles.word}>
                {t('start.Whatsapp')}
              </div>
            </div>
            <div className={styles.social}>
              <Phone className={styles.telegram} />
              <div className={styles.word}>
                8-800-9999-6547
              </div>
            </div>
            <div className={styles.social}>
              <Letter className={styles.telegram} />
              <div className={styles.word}>
                support@zion.ae
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
