import React from 'react';
import { get } from 'lodash';
import ToggleSwitch from '../../ToggleSwitch';
import styles from './Table.module.scss';

export default function Table({
  tableHead, list, notification, onChange,
}) {
  console.log(tableHead);
  if (notification) {
    return (
      <div className={styles.container}>
        <div className={styles.tab}>
          {tableHead.map((item) => (
            <div style={{ display: 'flex', flex: item.flex || 1 }} key={item.item}>
              {item.title}
            </div>
          ))}
        </div>
        <div className={styles.contentWrapper}>
          {list?.map((item) => (
            <div className={styles.row} key={Math.random()}>
              {tableHead.map((i, idx) => (
                <div key={i.item} className={`${styles.item} ${i.secondColor ? i.secondColor : ''}`} style={{ flex: i.flex || 1 }}>
                  {idx === 0 ? (
                    <div>{item.title}</div>
                  ) : (
                    <ToggleSwitch
                      id={i.title + item.title}
                      checked={item[i.item]}
                      item={[item.id, i.item]}
                      onClick={onChange}
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.tab}>
        {tableHead.map((item) => (
          <div className={item.title === 'Date' ? styles.titleLeft : styles.titleRight} style={{ display: 'flex', flex: item.flex || 1 }} key={item.item}>
            {item.title}
          </div>
        ))}
      </div>
      <div className={styles.contentWrapper}>
        {list?.map((item) => (
          <div className={styles.row} key={Math.random()}>
            {tableHead.map((i) => (
              <div key={i.item} className={`${i.item === 'status' ? styles.status : ''} ${styles.item} ${i.secondColor ? i.secondColor : ''}`} style={{ flex: i.flex || 1 }}>
                {get(item, i.item)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
