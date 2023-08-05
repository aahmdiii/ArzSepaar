import React, { useState, useEffect, useRef } from 'react';
import { ReactComponent as ArrowDown } from '../../../../media/svg/Arrow-down.svg';
import styles from './index.module.scss';
import CheckMark from '../../../../media/svg/check-mark.svg';

export default function DropDownMenu({
  itemsList,
  selectedItem,
  setSelected,
  dispatch,
  field,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const ddWrapperRef = useRef();

  const dropdownOnClickHandler = (item) => {
    if (field === 'overpaid_threshold' || field === 'underpaid_threshold') {
      dispatch({ [field]: item.currency_name });
    }
    // eslint-disable-next-line no-unused-expressions
    setSelected && setSelected(item.currency_name);
    if (field !== 'overpaid_threshold' && field !== 'underpaid_threshold') {
      dispatch({ field, value: item.currency_name });
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const checkIfClickedOutside = (e) => {
      if (isOpen && ddWrapperRef.current && !ddWrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', checkIfClickedOutside);
    return () => {
      document.removeEventListener('mousedown', checkIfClickedOutside);
    };
  }, [isOpen]);

  return (
    <div className={styles.container} ref={ddWrapperRef}>
      <button key={Math.random()} type="button" className={styles.headWrapper} onClick={() => setIsOpen(!isOpen)}>
        <div className={styles.title}>{selectedItem || itemsList?.at(0).value}</div>
        <ArrowDown />
      </button>
      <div className={`${styles.optionsWrapper} ${isOpen ? styles.showDd : ''}`}>

        {itemsList?.map((item) => (
          <button
            className={`${styles.option} ${styles.item} ${item.currency_name === selectedItem && styles.itemSelected}`}
            onClick={() => dropdownOnClickHandler(item)}
            key={Math.random()}
            type="button"
          >
            {item.currency_name}
            {item.currency_name === selectedItem && <img src={CheckMark} alt="check" width={17} height={17} />}
          </button>
        ))}
      </div>
    </div>
  );
}
