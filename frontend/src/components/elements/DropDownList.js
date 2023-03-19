import { useState, useEffect } from "react";
import ArrowDown from "../../media/svg/Arrow-down.svg";
import { DropdownItems } from "../../configs/mockarrays";

const DropDownList = ({ title, list, setTitle }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [headerTitle, setHeaderTitle] = useState(title);
  const [itemsList] = useState(DropdownItems);

  const dropdownOnClickHandler = (item) => {
    setHeaderTitle(item.title || item.name);
    setTitle(item);
    setIsOpen(!isOpen);
  };
  return (
    <div className={"dropdown-wrapper"}>
      <div className="dropdown-list-head" onClick={() => setIsOpen(!isOpen)}>
        <div>
          <div className={"header-title"}>{headerTitle}</div>
        </div>
        <ArrowDown className="icon-dropdown" />
      </div>
      <div className={`dropdown-options-wrapper ${isOpen ? "show-dd" : ""}`}>
        {list?.map((item) => {
          return (
            <div className={"dropdown-option header-title"} onClick={() => (item.id === 5 ? null : dropdownOnClickHandler(item))} key={item.id}>
              {item.title || item.name}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DropDownList;
