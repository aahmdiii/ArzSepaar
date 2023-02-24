import React from "react";
import MenuClose from "../../media/svg/close-menu.svg";

const BottomSheet = ({ item, setItem, body }) => {
  return (
    <div className="bottom-sheet-shadow" onClick={() => setItem()}>
      <div className="bottom-sheet-container">
        <div className="bottom-sheet-header">
          <div className="bottom-sheet-header-title">Transaction details</div>
          <MenuClose className="top-menu-close" />
        </div>
        <div className="bottom-sheet-body">{body}</div>
      </div>
    </div>
  );
};

export default BottomSheet;
