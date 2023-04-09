import React from 'react';
import Facebook from '../../../media/svg/facebook-icon.svg';
import Telegram from '../../../media/svg/telegram-icon.svg';
import Twitter from '../../../media/svg/twitter-icon.svg';
import Youtube from '../../../media/svg/youtube-icon.svg';
import styles from './FooterSocialWrapper.module.scss';

const components = {
  Facebook: <Facebook />, Telegram: <Telegram />, Twitter: <Twitter />, Youtube: <Youtube />,
};
export default function FooterSocialWrapper(props) {
  const { component } = props;

  return (
    <div className={styles.footerSocialWrapper}>
      {components[component]}
    </div>
  );
}
