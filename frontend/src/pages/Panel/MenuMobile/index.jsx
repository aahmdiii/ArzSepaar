import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SvgGetter from '../../../helpers/svg-getter';
import UserSidebarWidget from '../UserSidebarWidget';
import { PROVIDER_PANEL_OPTIONS, PROVIDER_PANEL_SETTINGS_OPTIONS } from '../../../configs/consts';
import styles from './index.module.scss';

export default function MenuMobile({
  selectedItem, setSelectedItem, menuStatus, openMenu,
}) {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(
    PROVIDER_PANEL_OPTIONS.filter((option) => option.type === type).map((option) => option.value),
  );
  const [subItems] = useState(
    PROVIDER_PANEL_SETTINGS_OPTIONS.filter(
      (option) => option.type === type,
    )
      .map((option) => option.value),
  );

  const ItemClickHandler = (item) => {
    setSelectedItem(item);
    openMenu(false);
  };

  function logout(itemText) {
    if (itemText === 'Logout') (window.location.href = `${document.location.origin}/logout/`);
    return ItemClickHandler(itemText);
  }
  const navigate = useNavigate();
  return (
    <div className={` ${styles.container} + ${menuStatus ? '' : styles.closed}`}>
      <section className={styles.section}>
        <div>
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
                  className={`${styles.pageWrapper} ${selectedItem === itemText ? styles.selected : ''}`}
                  key={itemText}
                  onClick={() => {
                    setSelectedItem(itemText);
                    openMenu(false);
                    navigate(url);
                  }}
                  type="button"
                >
                  <SvgGetter name={itemText} width={23} heigt={23} />
                  <p className={styles.pageName}>{itemText}</p>
                </button>
              );
            }
            return null;
          })}
        </div>
      </section>
      <section className={styles.section}>
        <UserSidebarWidget mobile />
        {subItems.map((itemText) => {
          let url = '';
          if (itemText === 'Account') {
            url = 'account';
          }
          return (
            <button
              className={`${styles.pageWrapper} ${selectedItem === itemText ? styles.selected : ''}`}
              key={itemText}
              onClick={() => { (logout(itemText)); navigate(url); }}
              type="button"
            >
              <SvgGetter name={itemText} width={23} heigt={23} />
              <p className={styles.pageName}>{itemText}</p>
            </button>
          );
        })}
      </section>
    </div>
  );
}
