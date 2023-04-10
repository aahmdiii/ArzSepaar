import React, { useState } from 'react';
import SvgGetter from '../../helpers/svg-getter';
import UserSidebarWidget from './UserSidebarWidget';
import { PROVIDER_PANEL_OPTIONS, PROVIDER_PANEL_SUB_OPTIONS } from '../../configs/consts';
import styles from './MenuMobile.module.scss';

export default function MenuMobile({
  selectedItem, setSelectedItem, menuStatus, openMenu,
}) {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(
    PROVIDER_PANEL_OPTIONS.filter((option) => option.type === type).map((option) => option.value),
  );
  const [subItems] = useState(
    PROVIDER_PANEL_SUB_OPTIONS.filter(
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
  return (
    <div className={` ${styles.container} + ${menuStatus ? '' : styles.closed}`}>
      <section className={styles.section}>
        <div>
          {items.map(
            (itemText) => itemText !== 'Dashboard' && (
            <button
              className={`${styles.pageWrapper} ${selectedItem === itemText ? styles.selected : ''}`}
              key={itemText}
              onClick={() => {
                setSelectedItem(itemText);
                openMenu(false);
              }}
              type="button"
            >
              <SvgGetter name={itemText} className={styles.pageSVG} />
              <p className={styles.pageName}>{itemText}</p>
            </button>
            ),
          )}
        </div>
      </section>
      <section className={styles.section}>
        <UserSidebarWidget mobile />
        {subItems.map((itemText) => (
          <button
            className={`${styles.pageWrapper} ${selectedItem === itemText ? styles.selected : ''}`}
            key={itemText}
            onClick={() => (logout(itemText))}
            type="button"
          >
            <SvgGetter name={itemText} className={styles.pageSVG} />
            <p className={styles.pageName}>{itemText}</p>
          </button>
        ))}
      </section>
    </div>
  );
}
