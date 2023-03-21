import { useState, useEffect } from "react";
import ArrowDown from "../../../media/svg/Arrow-down.svg";
import styles from "./DropDownMenu.module.scss";

export default function DropDownMenu({ itemsList, selectedItem, setSelectedItem }) {
  const [isOpen, setIsOpen] = useState(false);

  const dropdownOnClickHandler = (item) => {
    setSelectedItem(item.value);
    setIsOpen(!isOpen);
  };
  return (
    <div className={styles.dropdownMenuWrapper}>
      <div className={styles.dropdownMenuHead} onClick={() => setIsOpen(!isOpen)}>
        <div className={styles.dropdownMenuTitle}>{selectedItem || itemsList?.at(0).value}</div>
        <ArrowDown className={styles.iconDropdown} />
      </div>
      <div className={`${styles.dropdownOptions} ${isOpen ? styles.showDd : ""}`}>
        {itemsList?.map((item) => {
          return (
            <div
              className={`${styles.dropdownOption} ${styles.dropdownMenuItem} ${item.value === selectedItem && styles.dropdownMenuItemSelected}`}
              onClick={() => dropdownOnClickHandler(item)}
              key={item.id}
            >
              {item.value}
              {item.value === selectedItem && <img src={require("../../../media/svg/check-mark.svg").default} alt="check" width={17} height={17} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};
