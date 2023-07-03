import React, { useEffect, useState, useCallback } from 'react';
import { debounce } from 'lodash';
import { ToastContainer, toast } from 'react-toastify';
import styles from './index.module.scss';
import PanelContentWidget from '../../../../components/PanelContentWidget';
import Button from '../../../../components/Button';
import style from '../../../Wallet/index.module.scss';
import ArrowRight from '../../../../media/svg/green-arrow-right.svg';
import { stats } from '../../../../apis';
import CompletedImg from '../../../../media/png/check-mark.png';
import InCompletedImg from '../../../../media/png/uncheck-mark.png';

export default function WidgetCards() {
  const txt = (
    <div className={styles.txt}>
      Link is not available yet
    </div>
  );
  const notify = (title = '', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });
  const [data, setData] = useState();
  const [link, setLink] = useState(txt);

  const copyToClipboard = useCallback(
    debounce(
      (text, message) => {
        navigator.clipboard.writeText(text);
        notify(`${message} copied to clipboard`);
      },
      10000,
      { leading: true, trailing: false, maxWait: 10000 },
    ),
    [],
  );

  const linkButton = (
    <button
      className={styles.linkSection}
      type="button"
      onClick={() => copyToClipboard(`${window.location.href}${data?.referral_link}`, 'link')}
    >
      {window.location.href}
      {data?.referral_link}
    </button>
  );
  function cardData() {
    stats().then((res) => {
      setData(res);
      if (res.referral_link) {
        setLink(linkButton);
      }
    });
  }

  useEffect(() => {
    cardData();
  }, []);

  return (
    <>
      <div className={styles.widgetWrapper}>
        <div className={styles.widget}>
          <PanelContentWidget max={8} title="Available for withdrawal" value={data?.balance || ''}>
            <div className={styles.buttons}>
              <Button
                smallTitle="Withdrawal"
                style={{
                  padding: '0 5px',
                  marginTop: 5,
                  opacity: 0.5,
                }}
              >
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
              <Button
                smallTitle="FIAT withdrawal"
                style={{
                  padding: '0 5px',
                  marginTop: 5,
                  opacity: 0.5,
                  marginLeft: 5,
                }}
              >
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
        </div>
        <div className={`${styles.widget} ${styles.widgetMargin}`}>
          <PanelContentWidget title="Referral link" text={link}>
            <Button
              smallTitle="Tools"
              style={{
                padding: '0 5px',
                marginTop: 5,
                paddingLeft: 5,
                paddingRight: 5,
              }}
            >
              <img className={style.image} src={ArrowRight} alt="ArrowRight" />
            </Button>
          </PanelContentWidget>
        </div>
      </div>
      <div className={styles.widgetWrapper}>
        <div className={styles.widgetCard}>
          <PanelContentWidget max={8} title="Total amount of referrals" value={data?.total || ''} />
        </div>
        <div className={`${styles.widgetCard} ${styles.widgetCardMargin}`}>
          <PanelContentWidget max={8} title="Received income" value={data?.referral_count || ''} />
        </div>
        <div className={`${styles.widgetCard} ${styles.widgetCardMargin}`}>
          <PanelContentWidget max={8} title="Expected income" value={data?.expected || ''} />
        </div>
      </div>
      <ToastContainer hideProgressBar closeButton={false} />
    </>
  );
}
