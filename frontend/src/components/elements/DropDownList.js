import { useState, useEffect } from "react";
import ArrowDown from "../../media/svg/Arrow-down.svg";
import { DropdownItems } from "../../configs/mockarrays";
import styles from "./DropDownList.module.scss";

export default function DropDownList({ title, list, setTitle }) {
  const [isOpen, setIsOpen] = useState(false);
  const [headerTitle, setHeaderTitle] = useState(title);
  const [itemsList] = useState(DropdownItems);

  const dropdownOnClickHandler = (item) => {
    setHeaderTitle(item.title || item.name);
    setTitle(item);
    setIsOpen(!isOpen);
  };
  return (
    <div className={styles.dropdownWrapper}>
      <div className={styles.dropdownListHead} onClick={() => setIsOpen(!isOpen)}>
        <div>
          <div className={styles.headerTitle}>{headerTitle}</div>
        </div>
        <ArrowDown className={styles.iconDropdown} />
      </div>
      <div className={`${styles.dropdownOptionsWrapper} ${isOpen ? styles.showDd : ""}`}>
        {list?.map((item) => {
          return (
            <div className={`${styles.dropdownOption} ${styles.headerTitle}`} onClick={() => (item.id === 5 ? null : dropdownOnClickHandler(item))} key={item.id}>
              {item.title || item.name}
            </div>
          );
        })}
      </div>
    </div>
  );
};
