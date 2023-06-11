import React from 'react';
import { ReactComponent as BellSolidSvg } from '../../../media/svg/bell-solid.svg';
import { ReactComponent as MenuBtn } from '../../../media/svg/menu-button-black.svg';
import { ReactComponent as MenuClose } from '../../../media/svg/close-menu.svg';
import styles from './index.module.scss';

export default function PanelTopMenu({ menuStatus, openMenu }) {
  return (
    <div className={styles.container}>
      <h2>
        <span>DB Zion</span>
      </h2>
      <div className={styles.section}>
        <BellSolidSvg />
        <button type="button" onClick={() => openMenu(!menuStatus)}>
          {!menuStatus && <MenuBtn className={styles.menu} />}
          {menuStatus && <MenuClose className={styles.menuClose} />}
        </button>
      </div>
    </div>
  );
}
