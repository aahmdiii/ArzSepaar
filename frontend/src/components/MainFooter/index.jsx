import React from 'react';
import { useTranslation } from 'react-i18next';
import { SOCIAL_ICONS } from '../../configs/consts';
import FooterSocialWrapper from './FooterSocialWrapper';
import styles from './index.module.scss';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <>
      <div className={styles.footerContainer}>
        <div className={styles.footer}>
          <div className={styles.zion2022}>
            ©
            &nbsp;
            {t('footer.DBZion')}
            , 2022
          </div>
          <div className={styles.wordsWrapper}>
            <div className={styles.footersWords}>{t('global.commission')}</div>
            <div className={styles.footersWords}>{t('footer.referralProgram')}</div>
            <div className={styles.footersWords}>{t('footer.privacyPolicy')}</div>
            <div className={styles.footersWords}>{t('footer.termsOfUse')}</div>
            <div className={styles.footersWords}>{t('footer.aboutUs')}</div>
            <div className={styles.footersWords}>{t('footer.help')}</div>
          </div>
          <div className={styles.iconSocialWrapper}>
            {
              SOCIAL_ICONS.map((i) => (
                <FooterSocialWrapper
                  key={i.component}
                  component={i.component}
                />
              ))
            }
          </div>
        </div>
      </div>
      <div className={styles.mobilesFooter}>
        <div className={styles.footerMobile}>
          <div className={styles.wordsWrapper}>
            <div className={styles.footersWords}>{t('global.commission')}</div>
            <div className={styles.footersWords}>{t('footer.referralProgram')}</div>
            <div className={styles.footersWords}>{t('footer.privacyPolicy')}</div>
            <div className={styles.footersWords}>{t('footer.termsOfUse')}</div>
            <div className={styles.footersWords}>{t('footer.aboutUs')}</div>
            <div className={styles.footersWords}>{t('footer.help')}</div>
          </div>
          <div className={styles.iconSocialWrapper}>
            {
              SOCIAL_ICONS.map((i) => (
                <FooterSocialWrapper
                  key={i.component}
                  component={i.component}
                />
              ))
            }
          </div>
          <div className={styles.zion2022}>
            ©
            &nbsp;
            {t('footer.DBZion')}
            , 2022
          </div>
        </div>
      </div>
    </>
  );
}
