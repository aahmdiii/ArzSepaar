import React from 'react';
import styles from './index.module.scss';
import { ReactComponent as Dollar } from '../../../../media/svg/dollar.svg';
import { ReactComponent as Fire } from '../../../../media/svg/fire.svg';
import { ReactComponent as Lightning } from '../../../../media/svg/lightning.svg';
import { ReactComponent as Chat } from '../../../../media/svg/chat.svg';

export default function Welcome() {
  return (
    <div className={styles.container}>
      <div className={styles.mainWrapper}>
        <div className={styles.wrapper}>
          <div className={styles.top}>
            <span className={styles.title}>
              Welcome to Zion
            </span>
            <div className={styles.text}>
              Thank you for choosing Zion as your digital bank.
              Receiving payments with Zion will become much easier.
              Watch our video to learn about all the features you&apos;ll
              be able to use for your business.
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
            Start receiving payments
            <br />
            in cryptocurrencies today
          </span>
          <div className={styles.bottom}>
            <div className={styles.bottomSection}>
              <div>
                <Dollar className={styles.img} />
              </div>
              <div className={styles.receiving}>
                <span>50+&nbsp;</span>
                cryptocurrencies available
              </div>
            </div>
            <div className={styles.bottomSection}>
              <Fire className={styles.img} />
              <div className={styles.receiving}>
                <span>0,5%&nbsp;</span>
                commission for each transaction
              </div>
            </div>
            <div className={styles.bottomSection}>
              <Lightning className={styles.img} />
              <div className={styles.receiving}>
                All
                <span>&nbsp;useful features&nbsp;</span>
                you need
              </div>
            </div>
            <div className={styles.bottomSection}>
              <Chat className={styles.img} />
              <div className={styles.receiving}>
                Personal manager and
                <span>&nbsp;24/7 support&nbsp;</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
