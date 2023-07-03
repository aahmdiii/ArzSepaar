import React from 'react';
import styles from './index.module.scss';
import Button from '../../../components/Button';
import { ReactComponent as Telegram } from '../../../media/svg/telegram.svg';
import { ReactComponent as Whatsapp } from '../../../media/svg/whatsapp.svg';
import { ReactComponent as Phone } from '../../../media/svg/phone.svg';
import { ReactComponent as Letter } from '../../../media/svg/letter.svg';

export default function Contact() {
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.top}>
          <span className={styles.title}>
            Contact us
          </span>
          <span className={styles.topText}>
            Still have some questions? Contact us by a mail,
            messenger or send us a request and we will call you back
          </span>
        </div>
      </div>
      <div className={styles.bottom}>
        <div className={styles.left}>
          <div className={styles.bottomTitle}>
            Send request
          </div>
          <input placeholder="Your name" />
          <input className={styles.phone} placeholder="Phone number" />
          <Button
            title="Send"
            style={{
              backgroundColor: '#65B567',
              color: '#FFF',
              paddingRight: 40,
              paddingLeft: 40,
              marginTop: 20,
              opacity: 0.5,
            }}
          />
        </div>
        <div className={styles.right}>
          <div className={styles.bottomTitle}>
            Other options
          </div>
          <div className={styles.socialMedia}>
            <div className={styles.social}>
              <Telegram className={styles.telegram} />
              <div className={styles.word}>
                Telegram
              </div>
            </div>
            <div className={styles.social}>
              <Whatsapp className={styles.telegram} />
              <div className={styles.word}>
                Whatsapp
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
