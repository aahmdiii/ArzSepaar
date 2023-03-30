import React from "react";
import BellSolidSvg from "../../media/svg/bell-solid-svg";
import PropTypes from "prop-types";
import MenuBtn from "../../media/svg/menu-button-black.svg";
import MenuClose from "../../media/svg/close-menu.svg";
import styles from "./PanelTopMenu.module.scss";

export default function PanelTopMenu({menuStatus, openMenu}) {
  return (
    <div className={styles.panelTopMenu}>
      <h2>
        <span>DB Zion</span>
      </h2>
      <div className={styles.panelTopSection}>
        <BellSolidSvg className={styles.sidebarBellMobile}/>
        <div onClick={() => openMenu(!menuStatus)}>
          {!menuStatus && <MenuBtn className={styles.topMenu}/>}
          {menuStatus && <MenuClose className={styles.topMenuClose}/>}
        </div>
      </div>
    </div>
  );
};

PanelTopMenu.propTypes = {
  selectedItem: PropTypes.string,
  setSelectedItem: PropTypes.func.isRequired,
};
