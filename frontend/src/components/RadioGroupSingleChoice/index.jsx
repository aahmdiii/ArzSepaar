import React from 'react';
import styles from './index.module.scss';

export default function RadioGroupSingleChoice({
  list,
  defaultChecked,
  currencyId,
  field,
  updatelist,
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
        htmlFor={`${currencyId}-${field}-${item}-radio-option`}
      >
        {item}
        <input
          type="radio"
          name={`${currencyId}-${field}`}
          checked={isChecked(item, defaultChecked)}
          value={item}
          id={`${currencyId}-${field}-${item}-radio-option`}
          onChange={updatelist}
        />
        <span className={styles.checkmark} />
      </label>
    ))
  );
}
