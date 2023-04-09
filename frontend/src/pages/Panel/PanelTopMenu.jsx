import React from 'react';
import BellSolidSvg from '../../media/svg/bell-solid-svg';
import MenuBtn from '../../media/svg/menu-button-black.svg';
import MenuClose from '../../media/svg/close-menu.svg';
import styles from './PanelTopMenu.module.scss';

export default function PanelTopMenu({ menuStatus, openMenu }) {
  return (
    <div className={styles.container}>
      <h2>
        <span>DB Zion</span>
      </h2>
      <div className={styles.section}>
        <BellSolidSvg className={styles.bellMobile} />
        <button type="button" onClick={() => openMenu(!menuStatus)}>
          {!menuStatus && <MenuBtn className={styles.menu} />}
          {menuStatus && <MenuClose className={styles.menuClose} />}
        </button>
      </div>
    </div>
  );
}
