import React from 'react';
import style from './index.module.scss';

export default function Transactions() {
  return (
    <div className={style.container}>
      <div className={style.transaction}>
        <span className={style.topText}>
          Transactions
        </span>
      </div>
      <div className={style.allTransaction}>
        This section allows you to see all the transactions
        made by your customers and your own transactions
        when using conversions and withdraw your income.
        <span>
          &nbsp;Learn more about transactions.
        </span>
      </div>
    </div>
  );
}
