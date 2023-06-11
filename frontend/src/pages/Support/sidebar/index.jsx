import React, { useState } from 'react';
import SvgGetter from '../../../helpers/svg-getter';
import { PROVIDER_PANEL_SUPPORT_OPTIONS, PROVIDER_PANEL_LOGIN_OPTIONS } from '../../../configs/consts';
import styles from './index.module.scss';

export default function Sidebar({ selectedItem, setSelectedItem }) {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(PROVIDER_PANEL_SUPPORT_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const [subItems] = useState(PROVIDER_PANEL_LOGIN_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const selectHandler = (itemText) => {
    if (itemText !== 'Dashboard') setSelectedItem(itemText);
  };
  function logout(itemText) {
    if (itemText === 'Logout') (window.location.href = `${document.location.origin}/logout/`);
    return setSelectedItem(itemText);
  }
  return (
    <div className={styles.container}>
      <section className={styles.section}>
        <h2>
          <span>DB Zion</span>
        </h2>
        <div className={styles.pageWrapper}>
          {items.map((itemText) => (
            <button
              type="button"
              className={`${styles.page}
             ${selectedItem === itemText ? styles.selected : ''}`}
              key={itemText}
              onClick={() => {
                selectHandler(itemText);
              }}
            >
              <SvgGetter name={itemText} width={20} heigt={20} />
              <p className={styles.pageName}>{itemText}</p>
            </button>
          ))}
        </div>
      </section>
      <section className={styles.section}>
        {subItems.map((itemText) => (
          <button
            className={`${styles.page} ${selectedItem === itemText ? styles.selected : ''}`}
            key={itemText}
            onClick={() => { logout(itemText); }}
            type="button"
          >
            <SvgGetter name={itemText} width={20} heigt={20} />
            <p className={styles.pageName}>{itemText}</p>
          </button>
        ))}
      </section>
    </div>
  );
}
