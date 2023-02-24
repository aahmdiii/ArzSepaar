import React, { useState } from "react";
import BellSolidSvg from "../../media/svg/bell-solid-svg";
import PropTypes from "prop-types";
import SvgGetter from "../../helpers/svg-getter";
import UserSidebarWidget from "./user-sidebar-widget";
import { PROVIDER_PANEL_OPTIONS, PROVIDER_PANEL_SUB_OPTIONS } from "../../configs/consts";

const PanelSidebar = ({ selectedItem, setSelectedItem }) => {
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_PANEL_OPTIONS.filter((option) => option.type === type).map((option) => option.value));
  const [subItems] = useState(PROVIDER_PANEL_SUB_OPTIONS.filter((option) => option.type === type).map((option) => option.value));

  const selectHandler = (itemText) => {
    if (itemText !== "Dashboard") setSelectedItem(itemText);
  };

  return (
    <div className="panel-sidebar-wrapper">
      <section className="panel-sidebar-section">
        <h2>
          <span>DB Zion</span>
          {/* <BellSolidSvg className="sidebar-bell" /> */}
        </h2>
        <div className="panel-items-wrapper">
          {items.map(
            (itemText) =>
              itemText !== "Dashboard" && (
                <div className={`panel-item ${selectedItem === itemText ? "selected" : ""}`} key={itemText} onClick={() => selectHandler(itemText)}>
                  <SvgGetter name={itemText} className="panel-item-svg" />
                  <p className="panel-item-text">{itemText}</p>
                </div>
              )
          )}
        </div>
      </section>
      <section className="panel-sidebar-section">
        <UserSidebarWidget />
        {subItems.map(
          (itemText) =>
            itemText !== "Referral Program" && (
              <div
                className={`panel-item ${selectedItem === itemText ? "selected" : ""}`}
                key={itemText}
                onClick={() => (itemText === "Logout" ? (window.location.href = document.location.origin + "logout") : setSelectedItem(itemText))}
              >
                <SvgGetter name={itemText} className="panel-item-svg" />
                <p className="panel-item-text">{itemText}</p>
              </div>
            )
        )}
      </section>
    </div>
  );
};

PanelSidebar.propTypes = {
  selectedItem: PropTypes.string,
  setSelectedItem: PropTypes.func.isRequired,
};

export default PanelSidebar;
