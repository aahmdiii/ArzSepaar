import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import { debounce } from 'lodash';
import { ToastContainer, toast } from 'react-toastify';
import styles from './index.module.scss';
import PanelContentWidget from '../../../../components/PanelContentWidget';
import style from '../../../Wallet/index.module.scss';
import ArrowRight from '../../../../media/svg/green-arrow-right.svg';
import CompletedImg from '../../../../media/png/check-mark.png';
import InCompletedImg from '../../../../media/png/uncheck-mark.png';

export default function WidgetCards({ data }) {
  const { t } = useTranslation();
  const txt = (
    <div className={styles.txt}>
      {t('massage.Link is not available yet')}
    </div>
  );
  const notify = (title = '', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const [link, setLink] = useState(txt);

  const copyToClipboard = useCallback(
    debounce(
      (text, message) => {
        navigator.clipboard.writeText(text);
        notify(`${t(`${message} copied to clipboard`)}`);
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
      onClick={() => copyToClipboard(`${window.location.origin}${data?.referral_link}`, 'link')}
      id="referralLink"
    >
      {window.location.origin}
      {data?.referral_link}
    </button>
  );
  useEffect(() => {
    if (data?.referral_link) {
      setLink(linkButton);
    }
  }, [data?.referral_link]);
  return (
    <>
      <div className={styles.widgetWrapper}>
        <div className={styles.widget}>
          <PanelContentWidget max={8} title="Available for withdrawal" value={data?.balance || ''} id="AvailableForWithdrawal">
            <div>
              <Button variant="outlined" size="small" disabled>
                Withdrawal
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
              <Button variant="outlined" size="small" disabled sx={{ marginLeft: 1 }}>
                FIAT withdrawal
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
        </div>
        <div className={`${styles.widget} ${styles.widgetMargin}`}>
          <PanelContentWidget title="Referral link" text={link}>
            <div>
              <Button variant="outlined" size="small" disabled>
                Tools
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
        </div>
      </div>
      <div className={styles.widgetWrapper}>
        <div className={styles.widgetCard}>
          <PanelContentWidget max={8} title="Total number of referrals" value={data?.referral_count || ''} id="total" />
        </div>
        <div className={`${styles.widgetCard} ${styles.widgetCardMargin}`}>
          <PanelContentWidget max={8} title="Received income" value={data?.total || ''} id="received" />
        </div>
        <div className={`${styles.widgetCard} ${styles.widgetCardMargin}`}>
          <PanelContentWidget max={8} title="Expected income" value={data?.expected || ''} id="expected" />
        </div>
      </div>
      <ToastContainer hideProgressBar closeButton={false} />
    </>
  );
}
