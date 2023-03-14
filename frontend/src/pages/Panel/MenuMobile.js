import React, { useState } from "react";
import SvgGetter from "../../helpers/svg-getter";
import UserSidebarWidget from "../../components/elements/user-sidebar-widget";
import { PROVIDER_PANEL_OPTIONS, PROVIDER_PANEL_SUB_OPTIONS } from "../../configs/consts";

export default function MenuMobile({ selectedItem, setSelectedItem, menuStatus, openMenu }) {
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_PANEL_OPTIONS.filter((option) => option.type === type).map((option) => option.value));
  const [subItems] = useState(PROVIDER_PANEL_SUB_OPTIONS.filter((option) => option.type === type).map((option) => option.value));

  const ItemClickHandler = (item) => {
    setSelectedItem(item);
    openMenu(false);
  };
  return (
    <div className={`menu-mobile-container + ${menuStatus ? "" : "closed"}`}>
      <section className="menu-mobile-section">
        <div className="menu-mobile-wrapper">
          {items.map(
            (itemText) =>
              itemText !== "Dashboard" && (
                <div
                  className={`menu-mobile ${selectedItem === itemText ? "selected" : ""}`}
                  key={itemText}
                  onClick={() => {
                    setSelectedItem(itemText);
                    openMenu(false);
                  }}
                >
                  <SvgGetter name={itemText} className="menu-mobile-item-svg" />
                  <p className="menu-mobile-text">{itemText}</p>
                </div>
              )
          )}
        </div>
      </section>
      <section className="menu-mobile-section">
        <UserSidebarWidget mobile={true} />
        {subItems.map((itemText) => (
          <div
            className={`menu-mobile ${selectedItem === itemText ? "selected" : ""}`}
            key={itemText}
            onClick={() => (itemText === "Logout" ? (window.location.href = document.location.origin + "logout") : ItemClickHandler(itemText))}
          >
            <SvgGetter name={itemText} className="menu-mobile-item-svg" />
            <p className="menu-mobile-text">{itemText}</p>
          </div>
        ))}
      </section>
    </div>
  );
};
