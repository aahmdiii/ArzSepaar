import React from 'react';
import { SOCIAL_ICONS } from '../../../configs/consts';
import FooterSocialWrapper from './FooterSocialWrapper';
import styles from './index.module.scss';

export default function Footer() {
  return (
    <>
      <div className={styles.footerContainer}>
        <div className={styles.footer}>
          <div className={styles.zion2022}>© DB Zion, 2022</div>
          <div className={styles.wordsWrapper}>
            <div className={styles.footersWords}>Commission</div>
            <div className={styles.footersWords}>Referral program</div>
            <div className={styles.footersWords}>Privacy policy</div>
            <div className={styles.footersWords}>Terms of use</div>
            <div className={styles.footersWords}>About us</div>
            <div className={styles.footersWords}>Help</div>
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
            <div className={styles.footersWords}>Commission</div>
            <div className={styles.footersWords}>Referral program</div>
            <div className={styles.footersWords}>Privacy policy</div>
            <div className={styles.footersWords}>Terms of use</div>
            <div className={styles.footersWords}>About us</div>
            <div className={styles.footersWords}>Help</div>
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
          <div className={styles.zion2022}>© DB Zion, 2022</div>
        </div>
      </div>
    </>
  );
}
