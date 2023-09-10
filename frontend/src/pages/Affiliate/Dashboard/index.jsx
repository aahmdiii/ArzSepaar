import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import styles from './index.module.scss';
import TipTextBox from '../../Invoice/Tip';
import WidgetCards from './WidgetCards';
import Statistics from './Statistics';
import Offers from './Offers';
import { shopsApi } from '../../../services/_shops';

export default function Dashboard({ setSelectedTab, setOpenWithdrawal }) {
  const { t } = useTranslation();
  const { defaultShop } = useSelector((state) => state.app);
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
  const {
    mutate: getCards,
    data: cardsData,
    isLoading: cardDataLoading,
  } = shopsApi.useGetAffiliateStats();

  useEffect(() => {
    getCards();
  }, []);
  useEffect(() => {
    if (defaultShop) {
      getCards();
    }
  }, [defaultShop]);

  return (
    <div className={styles.container}>
      <div className={styles.dashboardWrapper}>
        <div className={styles.wrapper}>
          <TipTextBox data={dataForTipTextBox} />
          <WidgetCards
            data={cardsData?.data}
            loading={cardDataLoading}
            setSelectedTab={setSelectedTab}
            setOpenWithdrawal={setOpenWithdrawal}
          />
          <Statistics />
          <Offers />
        </div>
      </div>
    </div>
  );
}
