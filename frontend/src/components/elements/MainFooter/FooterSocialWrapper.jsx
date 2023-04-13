import React from 'react';
import { ReactComponent as Facebook } from '../../../media/svg/facebook-icon.svg';
import { ReactComponent as Telegram } from '../../../media/svg/telegram-icon.svg';
import { ReactComponent as Twitter } from '../../../media/svg/twitter-icon.svg';
import { ReactComponent as Youtube } from '../../../media/svg/youtube-icon.svg';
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
