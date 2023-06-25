import React from 'react';
import styles from './index.module.scss';
import rocket from './asset/rocket.png';
import face from './asset/face.png';

export default function FeaturesCard() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <img className={styles.image} alt="rocket" src={rocket} />
        <div className={styles.text}>
          <span className={styles.title}>
            Enjoy this great deal — 0% commission for the first 3 months
          </span>
          <span className={styles.bottomText}>
            Just learn about Zion, test all our features,
            try to use it for your shop and pay nothing
          </span>
        </div>
      </div>
      <div className={styles.card}>
        <img className={styles.image} alt="face" src={face} />
        <div className={styles.text}>
          <span className={styles.title}>
            Already using another service to receive payments?
          </span>
          <span className={styles.bottomText}>
            Okay, we will make commission at Zion 50% less than you current crypto acquiring
          </span>
        </div>
      </div>
    </div>
  );
}
