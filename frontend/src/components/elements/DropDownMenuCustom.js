import { useState, useEffect } from "react";
import ArrowDown from "../../media/svg/Arrow-down.svg";
import { DropdownItems } from "../../configs/mockarrays";
import { months } from "../../configs/consts";
import styles from "./dropDownMenuCuston.module.scss";

const DropDownMenuCustom = ({ setDateLt, setDateGt }) => {
  const [daysRange, setDayRange] = useState();
  const [range, setRange] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [headerTitle, setHeaderTitle] = useState("Today");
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
    <div className={styles.panelContentTablePaymentsTabFilterDropdownWrapper}>
      <div className={styles.panelContentDropdownHead} onClick={() => setIsOpen(!isOpen)}>
        <div>
          <div className={styles.title8}>{headerTitle}</div>
          <div className={styles.title6Sb3}>{daysRange}</div>
        </div>
        <ArrowDown className={styles.iconDropdown} />
      </div>
      <div className={`${styles.panelContentTablePaymentsTabFilterDropDownOptionsWrapper} ${isOpen ? styles.showDD : ""}`}>
        {itemsList.map((item) => {
          return (
            <div
              className={`${styles.panelContentTablePaymentsTabFilterDropdownOption} ${styles.title5}`}
              onClick={() => (item.id === 5 ? null : dropdownOnClickHandler(item))}
              key={item.id}
            >
              {item.title}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DropDownMenuCustom;
