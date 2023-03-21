import React, {useState} from "react";
import SvgGetter from "../../helpers/svg-getter";
import UserSidebarWidget from "./UserSidebarWidget";
import {PROVIDER_PANEL_OPTIONS, PROVIDER_PANEL_SUB_OPTIONS} from "../../configs/consts";
import styles from "./MenuMobile.module.scss";

export default function MenuMobile({selectedItem, setSelectedItem, menuStatus, openMenu}) {
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_PANEL_OPTIONS.filter((option) => option.type === type).map((option) => option.value));
  const [subItems] = useState(PROVIDER_PANEL_SUB_OPTIONS.filter((option) => option.type === type).map((option) => option.value));

  const ItemClickHandler = (item) => {
    setSelectedItem(item);
    openMenu(false);
  };
  return (
    <div className={` ${styles.menuMobileContainer} + ${menuStatus ? "" : styles.closed}`}>
      <section className={styles.menuMobileSection}>
        <div>
          {items.map(
            (itemText) =>
              itemText !== "Dashboard" && (
                <div
                  className={`${styles.menuMobile} ${selectedItem === itemText ? styles.selected : ""}`}
                  key={itemText}
                  onClick={() => {
                    setSelectedItem(itemText);
                    openMenu(false);
                  }}
                >
                  <SvgGetter name={itemText} className={styles.menuMobileItemSvg}/>
                  <p className={styles.menuMobileText}>{itemText}</p>
                </div>
              )
          )}
        </div>
      </section>
      <section className={styles.menuMobileSection}>
        <UserSidebarWidget mobile={true}/>
        {subItems.map((itemText) => (
          <div
            className={`${styles.menuMobile} ${selectedItem === itemText ? styles.selected : ""}`}
            key={itemText}
            onClick={() => (itemText === "Logout" ? (window.location.href = document.location.origin + "/logout/") : ItemClickHandler(itemText))}
          >
            <SvgGetter name={itemText} className={styles.menuMobileItemSvg} />
            <p className={styles.menuMobileText}>{itemText}</p>
          </div>
        ))}
      </section>
    </div>
  );
};
