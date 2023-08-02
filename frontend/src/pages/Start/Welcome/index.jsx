import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './index.module.scss';
import { ReactComponent as Dollar } from '../../../media/svg/dollar.svg';
import { ReactComponent as Fire } from '../../../media/svg/fire.svg';
import { ReactComponent as Lightning } from '../../../media/svg/lightning.svg';
import { ReactComponent as Chat } from '../../../media/svg/chat.svg';

export default function Welcome() {
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.mainWrapper}>
        <div className={styles.wrapper}>
          <div className={styles.top}>
            <span className={styles.title}>
              {t('start.WelcomeToZion')}
            </span>
            <div className={styles.text}>
              {t('start.thankYou')}
            </div>
          </div>
          <div className={styles.right}>
            <iframe
              width="100%"
              height="190px"
              src="https://www.youtube.com/embed/LSyJUHNySZo"
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              style={{ borderRadius: '8px' }}
              frameBorder={0}
            />
          </div>
        </div>
        <div>
          <span className={styles.title}>
            {t('start.startReceiving')}
            <br />
            {t('start.inCryptocurrencies')}
          </span>
          <div className={styles.bottom}>
            <div className={styles.bottomSection}>
              <div>
                <Dollar className={styles.img} />
              </div>
              <div className={styles.receiving}>
                <span>50+&nbsp;</span>
                {t('start.cryptocurrenciesAvailable')}
              </div>
            </div>
            <div className={styles.bottomSection}>
              <Fire className={styles.img} />
              <div className={styles.receiving}>
                <span>0,5%&nbsp;</span>
                {t('start.commissionForEachTransaction')}
              </div>
            </div>
            <div className={styles.bottomSection}>
              <Lightning className={styles.img} />
              <div className={styles.receiving}>
                {t('start.all')}
                <span>
                  &nbsp;
                  {t('start.usefulFeatures')}
                  &nbsp;
                </span>
                {t('start.youNeed')}
              </div>
            </div>
            <div className={styles.bottomSection}>
              <Chat className={styles.img} />
              <div className={styles.receiving}>
                {t('start.PersonalManager')}
                <span>
                  &nbsp;
                  24/7
                  &nbsp;
                  {t('start.support')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
