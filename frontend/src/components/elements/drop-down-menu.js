import { useState, useEffect } from "react";
import ArrowDown from "../../media/svg/Arrow-down.svg";
import CheckMark from "../../media/svg/check-mark.svg";

const DropDownMenu = ({ itemsList, selectedItem, setSelectedItem }) => {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownOnClickHandler = (item) => {
    setSelectedItem(item.value);
    setIsOpen(!isOpen);
  };
  return (
    <div className={"dropdown-menu-wrapper"} style={{ width: "100%" }}>
      <div className="dropdown-menu-head" onClick={() => setIsOpen(!isOpen)}>
        <div className={"dropdown-menu-title"}>{selectedItem || itemsList?.at(0).value}</div>
        <ArrowDown className="icon-dropdown" />
      </div>
      <div className={`dropdown-options ${isOpen ? "show-dd" : ""}`}>
        {itemsList?.map((item) => {
          return (
            <div
              className={`dropdown--option dropdown-menu-item ${item.value === selectedItem && "dropdown-menu-item-selected"}`}
              onClick={() => dropdownOnClickHandler(item)}
              key={item.id}
            >
              {item.value}
              {item.value === selectedItem && <img src={require("../../media/svg/check-mark.svg").default} alt="check" width={17} height={17} />}
            </div>
          );
        })}
        {/* <div className="title-5 panel-content-dropdown-custom">Custom</div> */}
      </div>
    </div>
  );
};

export default DropDownMenu;
