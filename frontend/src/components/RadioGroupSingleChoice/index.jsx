import React from 'react';
import styles from './index.module.scss';

export default function RadioGroupSingleChoice({
  list,
  defaultChecked,
  currencyId,
  field,
  updatelist,
  currencyName,
}) {
  // eslint-disable-next-line consistent-return
  function isChecked(item, status) {
    if (status === false) {
      return item === 'Shop';
    } if (status === true) {
      return item === 'Client';
    }
    return false;
  }

  return (
    list.map((item) => (
      <label
        key={`${currencyId}-${field}-${item}-radio-option`}
        className={styles.container}
        htmlFor={`${currencyName}_${field}_${item}`}
      >
        {item}
        <input
          type="radio"
          name={`${currencyId}-${field}`}
          checked={isChecked(item, defaultChecked)}
          value={item}
          id={`${currencyName}_${field}_${item}`}
          onChange={updatelist}
        />
        <span className={styles.checkmark} />
      </label>
    ))
  );
}
