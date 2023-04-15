import React from 'react';
import styles from './Table.module.scss';
import EyeSVG from '../../../../../media/svg/eye.svg';

const items = [
  {
    id: 0, title: 'Payment ID', value: 'reference', extraValue: '',
  },
  {
    id: 2, title: 'Original Price', value: 'amount', extraValue: 'currency',
  },
  {
    id: 3, title: 'Amount sent', value: 'payment_amount', extraValue: 'payment_currency',
  },
  {
    id: 3, title: 'Amount received', value: 'payment_outcome_amount', extraValue: 'payment_currency',
  },
  {
    id: 4, title: 'Status', value: 'status', extraValue: '',
  },
  {
    id: 5, title: 'Created at', value: 'created_at', extraValue: '',
  },
  {
    id: 6, title: 'Last updated at', value: 'modified_at', extraValue: '',
  },
  {
    id: 7, title: 'Actions', value: '', extraValue: '',
  },
];

export default function Table({ invoices, showDetails }) {
  function record(item, invoice) {
    if (item.title !== 'Actions') {
      if (invoice[item.value]) {
        if (item.value === 'created_at' || item.value === 'modified_at') {
          if (invoice[item.value]) {
            return `${invoice[item.value]?.substring(0, 10)}, ${invoice[item.value]?.substring(11, 16)}`;
          }
          return '';
        }
        return `${invoice[item.value]} ${invoice[item.extraValue] || ''}` || '';
      }
      return '-';
    }
    return (
      <button type="button" className={styles.details} onClick={() => showDetails(invoice)}>
        <img src={EyeSVG} width={25} height={20} alt="details" />
      </button>
    );
  }
  return (
    <div className={styles.tableRowContainer}>
      <table>
        <thead>
          <tr>
            {items.map((ele) => (
              <th key={Math.random()}>{ele.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {invoices?.map((invoice) => (
            <tr key={Math.random()}>
              {items.map((item) => (
                <td key={Math.random()} className={styles[invoice[item.value]]}>
                  {record(item, invoice)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
