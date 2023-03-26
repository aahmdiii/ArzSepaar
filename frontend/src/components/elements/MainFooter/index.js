import React from "react";
import {SOCIAL_ICONS} from "../../../configs/consts";
import FooterSocialWrapper from "./FooterSocialWrapper";
import styles from "./index.module.scss";

export default function Footer() {
  return (
    <>
      <div className={styles.panelContentFooterContainer}>
        <div className={styles.panelContentFooter}>
          <div className={styles.zion2022}>© DB Zion, 2022</div>
          <div className={styles.wordsInFooterWrapper}>
            <div className={styles.wordsInFooter}>Commission</div>
            <div className={styles.wordsInFooter}>Referral program</div>
            <div className={styles.wordsInFooter}>Privacy policy</div>
            <div className={styles.wordsInFooter}>Terms of use</div>
            <div className={styles.wordsInFooter}>About us</div>
            <div className={styles.wordsInFooter}>Help</div>
          </div>
          <div className={styles.iconSocialWrapper}>
            {SOCIAL_ICONS.map((i) => {
              return <FooterSocialWrapper key={i.component} component={i.component}/>;
            })}
          </div>
        </div>
      </div>
      <div className={styles.panelContentFooterContainerMobile}>
        <div className={styles.panelContentFooterMobile}>
          <div className={styles.wordsInFooterWrapper}>
            <div className={styles.wordsInFooter}>Commission</div>
            <div className={styles.wordsInFooter}>Referral program</div>
            <div className={styles.wordsInFooter}>Privacy policy</div>
            <div className={styles.wordsInFooter}>Terms of use</div>
            <div className={styles.wordsInFooter}>About us</div>
            <div className={styles.wordsInFooter}>Help</div>
          </div>
          <div className={styles.iconSocialWrapper}>
            {SOCIAL_ICONS.map((i) => {
              return <FooterSocialWrapper key={i.component} component={i.component}/>;
            })}
          </div>
          <div className={styles.zion2022}>© DB Zion, 2022</div>
        </div>
      </div>
    </>
  );
};
