import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './index.module.scss';
import mobile from './assets/mobile.png';
import laptop from './assets/laptop.png';

export default function Offers() {
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.mainTitle}>{t('affiliate.offersPartners')}</div>
        <div className={styles.text}>
          {t('affiliate.dontMissDeals')}
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.bottomSection}>
          <img className={styles.img} src={mobile} alt="mobile" />
          <span className={styles.title}>
            {t('affiliate.commissionPercentage')}
          </span>
          <div className={styles.text}>
            {t('affiliate.whenInvite')}
          </div>
        </div>
        <div className={`${styles.right} ${styles.bottomSection}`}>
          <img className={styles.img} src={laptop} alt="laptop" />
          <span className={styles.title}>
            {t('affiliate.lowerCommission')}
          </span>
          <div className={styles.text}>
            {t('affiliate.potentialReferral')}
          </div>
        </div>
      </div>
    </div>
  );
}
