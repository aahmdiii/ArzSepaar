import React from 'react';
import { useSelector } from 'react-redux';
import styles from './RadioGroupSingleChoice.module.scss';
import { setCommission } from '../../apis';

export default function RadioGroupSingleChoice({
  list,
  defaultChecked,
  currencyId,
  field,
}) {
  const { defaultShop } = useSelector((state) => state.app);

  function onClickHandler(elem) {
    setCommission(defaultShop.id, {
      id: `${currencyId}`,
      [field]: elem.target.value === 'Shop' ? 'true' : 'false',
    });
  }

  // eslint-disable-next-line consistent-return
  function isChecked(item) {
    return defaultChecked === true ? item === 'Shop' && true : item === 'Client' && true;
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
          defaultChecked={isChecked(item)}
          value={item}
          id={`${currencyId}-${field}-${item}-radio-option`}
          onChange={onClickHandler}
        />
        <span className={styles.checkmark} />
      </label>
    ))
  );
}
