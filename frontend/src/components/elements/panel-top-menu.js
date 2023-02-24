import React from "react";
import BellSolidSvg from "../../media/svg/bell-solid-svg";
import PropTypes from "prop-types";
import MenuBtn from "./../../media/svg/menu-button-black.svg";
import MenuClose from "../../media/svg/close-menu.svg";

const PanelTopMenu = ({ menuStatus, openMenu }) => {
  return (
    <div className="panel-top-menu">
      <h2>
        <span>DB Zion</span>
      </h2>
      <div className="panel-top-section">
        <BellSolidSvg className="sidebar-bell-mobile" />
        <div onClick={() => openMenu(!menuStatus)}>
          {!menuStatus && <MenuBtn className="top-menu" />}
          {menuStatus && <MenuClose className="top-menu-close" />}
        </div>
      </div>
    </div>
  );
};

PanelTopMenu.propTypes = {
  selectedItem: PropTypes.string,
  setSelectedItem: PropTypes.func.isRequired,
};

export default PanelTopMenu;
