import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SvgGetter from '../../helpers/svg-getter';
import UserSidebarWidget from './UserSidebarWidget';
import {
  PROVIDER_PANEL_OPTIONS,
  PROVIDER_PANEL_SETTINGS_OPTIONS,
  PROVIDER_PANEL_SUB_OPTIONS,
} from '../../configs/consts';
import styles from './PanelSidebar.module.scss';
// import FastBackward from '../../media/png/fast-backward.png';

export default function PanelSidebar({ selectedItem, setSelectedItem }) {
  const [type] = useState('Provider'); // devMode
  const [items] = useState(PROVIDER_PANEL_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const [settingsItems] = useState(PROVIDER_PANEL_SETTINGS_OPTIONS.filter(
    (option) => option.type === type,
  ).map(
    (option) => option.value,
  ));
  const [subItems] = useState(PROVIDER_PANEL_SUB_OPTIONS.map(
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
          <span>Zion</span>
        </h2>
        <div className={styles.pageWrapper}>
          {items.map((itemText) => {
            let url = '';
            if (itemText === 'Settings') {
              url = 'settings';
            }
            if (itemText !== 'Affiliate program') {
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
      <section className={`${styles.section} ${styles.shopSection}`}>
        <UserSidebarWidget classnames={styles.shopWidget} />
      </section>
      <section className={styles.section}>
        {settingsItems.map((itemText) => {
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
      <hr className={styles.horizontalRule} />
      <section className={`${styles.section} ${styles.subSection}`}>
        {subItems.map((itemText) => {
          if (itemText === 'English') {
            return (
              <button
                className={`${styles.page} ${selectedItem === itemText ? styles.selected : ''}`}
                key={itemText}
                type="button"
                style={{
                  width: 'calc(100%-2rem)',
                }}
              >
                <button className={styles.lang} type="button">
                  {itemText}
                </button>
              </button>
            );
          }
          if (itemText === 'API documentation') {
            return (
              <button
                className={`${styles.page} ${selectedItem === itemText ? styles.selected : ''}`}
                key={itemText}
                onClick={() => { selectHandler(itemText); }}
                type="button"
                style={{
                  justifyContent: 'space-between',
                  width: 'calc(100%-2rem)',
                }}
              >
                <p className={styles.pageName}>{itemText}</p>
              </button>
            );
          }
          if (itemText === 'Logout') {
            return (
              <button
                className={`${styles.page} ${selectedItem === itemText ? styles.selected : ''}`}
                key={itemText}
                onClick={() => { logout(itemText); }}
                type="button"
                style={{
                  justifyContent: 'space-between',
                  width: 'calc(100%-2rem)',
                }}
              >
                <p className={styles.pageName}>{itemText}</p>
                {/* <img */}
                {/*  src={FastBackward} */}
                {/*  alt={`${PROVIDER_PANEL_SUB_OPTIONS[1].value}-icon`} */}
                {/*  style={{* /}
                {/*    width: 15, */}
                {/*    height: 15, */}
                {/*    display: 'flex', */}
                {/*    filter: 'brightness(.5)', */}
                {/*    alignItems: 'flex-end', */}
                {/*    marginRight: '2.1rem', */}
                {/*  }} */}
                {/* /> */}
                {/* <SvgGetter name={itemText} width={20} heigt={20} /> */}
              </button>
            );
          }
          return null;
        })}
      </section>
    </div>
  );
}
