import React from 'react';
import styles from './index.module.scss';
import mobile from './assets/mobile.png';
import laptop from './assets/laptop.png';

export default function Offers() {
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.mainTitle}>Offers for partners</div>
        <div className={styles.text}>
          Don&apos;t miss our best deals for partners. These offers will help you to increase
          your monthly
          income and get better results from participating in our affiliate program. Stay tuned!
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.bottomSection}>
          <img className={styles.img} src={mobile} alt="mobile" />
          <span className={styles.title}>
            0% commission during the first 3 months
          </span>
          <div className={styles.text}>
            Every time when you invite a new referral
            you can offer them a gift that will definitely convince them to try our...
          </div>
        </div>
        <div className={`${styles.right} ${styles.bottomSection}`}>
          <img className={styles.img} src={laptop} alt="laptop" />
          <span className={styles.title}>
            Lower commission for new clients
          </span>
          <div className={styles.text}>
            If your potential referral is already using another service
            then there is a perfect offer for them! 50% lower commiss...
          </div>
        </div>
      </div>
    </div>
  );
}
