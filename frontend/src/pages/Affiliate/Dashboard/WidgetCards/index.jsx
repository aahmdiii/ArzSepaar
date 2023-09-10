import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Skeleton,
  Typography,
} from '@mui/material';
import { debounce } from 'lodash';
import { toast } from 'react-toastify';
import styles from './index.module.scss';
import { ReactComponent as CopyIcon } from '../../../../media/svg/copyMini.svg';
import PanelContentWidget from '../../../../components/PanelContentWidget';
import style from '../../../Wallet/index.module.scss';
import ArrowRight from '../../../../media/svg/green-arrow-right.svg';
import CompletedImg from '../../../../media/png/check-mark.png';
import UnCompletedImg from '../../../../media/png/uncheck-mark.png';

export default function WidgetCards({
  data,
  loading,
  setSelectedTab,
  setOpenWithdrawal,
}) {
  const { t } = useTranslation();
  const txt = (
    <div className={styles.txt}>
      {t('message.Link is not available yet')}
    </div>
  );
  const notify = (title, status = true) => {
    if (status) {
      toast.success(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    } else {
      toast.error(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    }
  };

  const [link, setLink] = useState(txt);

  const copyToClipboard = useCallback(
    debounce(
      (text, message) => {
        navigator.clipboard.writeText(text);
        notify(`${t(`${message} copied to clipboard`)}`, true);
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
      onClick={() => copyToClipboard(`${process.env.REACT_APP_AUTH}ref/${data?.referral_link}/`, t('affiliate.link'))}
      id="referralLink"
    >
      {`${process.env.REACT_APP_AUTH}`.substr(0, 16)}
      {`.../ref/${data?.referral_link}/`}
      <CopyIcon width="20px" opacity="0.5" />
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
          <PanelContentWidget
            max={8}
            title={t('affiliate.availableWithdrawal')}
            value={data?.balance}
            loading={loading}
            id="AvailableForWithdrawal"
          >
            <div>
              <Button variant="outlined" size="small" onClick={() => setOpenWithdrawal(true)}>
                <Typography variant="xxSmallSemiBold">
                  {t('global.withdrawal')}
                </Typography>
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </div>
          </PanelContentWidget>
        </div>
        <div className={`${styles.widget} ${styles.widgetMargin}`}>
          <PanelContentWidget title={t('affiliate.referralLink')} text={loading ? <Skeleton variant="text" animation="wave" /> : link}>
            <Box sx={{ marginTop: '5px' }}>
              <Button variant="outlined" size="small" onClick={() => setSelectedTab('Referral links')}>
                <Typography variant="xxSmallSemiBold">
                  {t('affiliate.tools')}
                </Typography>
                <img className={style.image} src={ArrowRight} alt="ArrowRight" />
              </Button>
            </Box>
          </PanelContentWidget>
        </div>
      </div>
      <div className={styles.widgetWrapper}>
        <div className={styles.widgetCard}>
          <PanelContentWidget
            max={8}
            title={t('affiliate.totalNumberReferrals')}
            value={data?.referral_count}
            loading={loading}
            id="total"
          />
        </div>
        <div className={`${styles.widgetCard} ${styles.widgetCardMargin}`}>
          <PanelContentWidget
            max={8}
            title={t('affiliate.receivedIncome')}
            value={data?.total}
            loading={loading}
            id="received"
          />
        </div>
        <div className={`${styles.widgetCard} ${styles.widgetCardMargin}`}>
          <PanelContentWidget
            max={8}
            title={t('affiliate.expectedIncome')}
            value={data?.expected}
            loading={loading}
            id="expected"
          />
        </div>
      </div>
    </>
  );
}
