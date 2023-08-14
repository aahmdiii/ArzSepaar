import React from 'react';
import { useTranslation } from 'react-i18next';
import style from './index.module.scss';

export default function Transactions() {
  const { t } = useTranslation();
  return (
    <div className={style.container}>
      <div className={style.transaction}>
        <span className={style.topText}>
          {t('transactions.transactions')}
        </span>
      </div>
      <div className={style.allTransaction}>
        {t('transactions.transactionExplain')}
        <span>
          &nbsp;
          {t('transactions.learnMoreTransaction')}
        </span>
      </div>
    </div>
  );
}
