import React from 'react';
import styles from './Table.module.scss';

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
  return (
    <div className={styles.tableRowContainer}>
      <table>
        <thead>
          <tr>
            {items.map((ele) => (
              <th>{ele.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {invoices?.map((invoice) => (
            <tr>
              {items.map((item) => (
                <td className={styles[invoice[item.value]]}>
                  {item.title !== 'Actions' ? (
                    invoice[item.value] ? (
                      item.value === 'created_at' || item.value === 'modified_at' ? (
                        invoice[item.value] ? (
                          `${invoice[item.value]?.substring(0, 10)}, ${invoice[item.value]?.substring(11, 16)}`
                        ) : (
                          ''
                        )
                      ) : (
                        `${invoice[item.value]} ${invoice[item.extraValue] || ''}` || ''
                      )
                    ) : (
                      '-'
                    )
                  ) : (
                    <button type="button" className={styles.details} onClick={() => showDetails(invoice)}>
                      <img src={require('../../../../../media/svg/eye.svg').default} width={25} height={20} alt="details" />
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
