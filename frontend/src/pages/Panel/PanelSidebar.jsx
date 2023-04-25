import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SvgGetter from '../../helpers/svg-getter';
import UserSidebarWidget from './UserSidebarWidget';
import { PROVIDER_PANEL_OPTIONS, PROVIDER_PANEL_SUB_OPTIONS } from '../../configs/consts';
import styles from './PanelSidebar.module.scss';

export default function PanelSidebar({ selectedItem, setSelectedItem }) {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(PROVIDER_PANEL_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const [subItems] = useState(PROVIDER_PANEL_SUB_OPTIONS.filter(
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
  const navigate = useNavigate();
  return (
    <div className={styles.container}>
      <section className={styles.section}>
        <h2>
          <span>DB Zion</span>
        </h2>
        <div className={styles.pageWrapper}>
          {items.map((itemText) => {
            let url = '';
            if (itemText === 'Statistics') {
              url = 'statistics';
            }
            if (itemText === 'Settings') {
              url = 'settings';
            }
            if (itemText !== 'Dashboard') {
              return (
                <button
                  type="button"
                  className={`${styles.page}
                 ${selectedItem === itemText ? styles.selected : ''}`}
                  key={itemText}
                  onClick={() => {
                    selectHandler(itemText);
                    navigate(url);
                  }}
                >
                  <SvgGetter name={itemText} width={20} heigt={20} />
                  <p className={styles.pageName}>{itemText}</p>
                </button>
              );
            }
            return null;
          })}
        </div>
      </section>
      <section className={styles.section}>
        <UserSidebarWidget />
        {subItems.map((itemText) => {
          let url = '';
          if (itemText === 'Account') {
            url = 'account';
          }
          if (itemText !== 'Referral Program') {
            return (
              <button
                className={`${styles.page} ${selectedItem === itemText ? styles.selected : ''}`}
                key={itemText}
                onClick={() => { logout(itemText); navigate(url); }}
                type="button"
              >
                <SvgGetter name={itemText} width={20} heigt={20} />
                <p className={styles.pageName}>{itemText}</p>
              </button>
            );
          }
          return null;
        })}
      </section>
    </div>
  );
}
