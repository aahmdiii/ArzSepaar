import React, { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import styles from './index.module.scss';
import TipTextBox from '../../Invoice/Tip';
import WidgetCards from './WidgetCards';
import Statistics from './Statistics';
import Offers from './Offers';
import { stats } from '../../../apis';

export default function Dashboard() {
  const { t } = useTranslation();
  const dataForTipTextBox = {
    title: <div className={styles.title}>{t('affiliate.affiliateProgram')}</div>,
    text: (
      <div>
        <div className={styles.top}>
          {t('affiliate.zionAffiliateProgram')}
          <span>
            &nbsp;
            {t('affiliate.readMore')}
          </span>
          <br />
          {t('affiliate.joinAffiliate')}
        </div>
        <Button variant="contained" disabled>
          {t('affiliate.becomePartner')}
        </Button>
      </div>
    ),
  };
  const [data, setData] = useState();
  const cardData = () => {
    stats().then((res) => {
      setData(res);
    });
  };
  useEffect(() => {
    cardData();
  }, []);
  return (
    <div className={styles.container}>
      <div className={styles.dashboardWrapper}>
        <div className={styles.wrapper}>
          <TipTextBox data={dataForTipTextBox} />
          <WidgetCards data={data} />
          <Statistics />
          <Offers />
        </div>
      </div>
    </div>
  );
}
