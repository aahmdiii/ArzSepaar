import { useState, useEffect } from "react";
import ArrowDown from "../../media/svg/Arrow-down.svg";
import { DropdownItems } from "../../configs/mockarrays";
import { months } from "../../configs/consts";

const DropDownMenuCustom = ({ setDateLt, setDateGt }) => {
  const [daysRange, setDayRange] = useState();
  const [range, setRange] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [headerTitle, setHeaderTitle] = useState("Today");
  // const [selectedItem, setSelectedItem] = useState(headerTitle && setSelectedItem(headerTitle));
  const [itemsList] = useState(DropdownItems);

  const dayCalculator = () => {
    const current = new Date();
    const newDate = new Date();
    newDate.setDate(newDate.getDate() - range);
    const lastDay = `${current.getDate()} ${months[current.getMonth()]},${current.getFullYear()}`;
    const firstDay = `${newDate.getDate()} ${months[newDate.getMonth()]},${newDate.getFullYear()}`;
    setDateGt(`${newDate.getFullYear()}-${newDate.getMonth()}-${newDate.getDate()}`);
    setDateLt(`${current.getFullYear()}-${current.getMonth()}-${current.getDate()}`);
    if (range === 0) setDayRange(firstDay);
    else if (range === 1) setDayRange(firstDay);
    else setDayRange(firstDay + " - " + lastDay);
  };
  useEffect(() => {
    dayCalculator();
  }, [range]);

  const dropdownOnClickHandler = (item) => {
    setHeaderTitle(item.title);
    setRange(item.range);
    setIsOpen(!isOpen);
  };
  return (
    <div className={"panel-content-table-payments-tab-filter-dropdown-wrapper"}>
      <div className="panel-content-dropdown-head" onClick={() => setIsOpen(!isOpen)}>
        <div>
          <div className={"title-8"}>{headerTitle}</div>
          <div className={"title-6-sb-3"}>{daysRange}</div>
        </div>
        <ArrowDown className="icon-dropdown" />
      </div>
      <div className={`panel-content-table-payments-tab-filter-dropdown-options-wrapper ${isOpen ? "show-dd" : ""}`}>
        {itemsList.map((item) => {
          return (
            <div
              className={"panel-content-table-payments-tab-filter-dropdown-option title-5"}
              // onClick={selectedItem === item ? setHeaderTitle(item) : null}
              onClick={() => (item.id === 5 ? null : dropdownOnClickHandler(item))}
              key={item.id}
            >
              {item.title}
            </div>
          );
        })}
        {/* <div className="title-5 panel-content-dropdown-custom">Custom</div> */}
      </div>
    </div>
  );
};

export default DropDownMenuCustom;
