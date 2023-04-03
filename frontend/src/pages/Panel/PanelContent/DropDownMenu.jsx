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
    <div className={styles.container}>
      <div className={styles.headWrapper} onClick={() => setIsOpen(!isOpen)}>
        <div className={styles.title}>{selectedItem || itemsList?.at(0).value}</div>
        <ArrowDown className={styles.arrowDown} />
      </div>
      <div className={`${styles.optionsWrapper} ${isOpen ? styles.showDd : ""}`}>
        {itemsList?.map((item) => {
          return (
            <div
              className={`${styles.option} ${styles.item} ${item.value === selectedItem && styles.itemSelected}`}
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
