import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './index.module.scss';
import rocket from './asset/rocket.png';
import face from './asset/face.png';

export default function FeaturesCard() {
  const { t } = useTranslation();
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <img className={styles.image} alt="rocket" src={rocket} />
        <div className={styles.text}>
          <span className={styles.title}>
            {t('start.enjoyThisGreatDeal')}
          </span>
          <span className={styles.bottomText}>
            {t('start.learnAboutZion')}
          </span>
        </div>
      </div>
      <div className={styles.card}>
        <img className={styles.image} alt="face" src={face} />
        <div className={styles.text}>
          <span className={styles.title}>
            {t('start.usingAnotherService')}
          </span>
          <span className={styles.bottomText}>
            {t('start.weWillMakeCommission')}
          </span>
        </div>
      </div>
    </div>
  );
}
