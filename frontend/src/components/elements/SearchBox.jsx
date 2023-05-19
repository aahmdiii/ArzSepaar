import React, { useRef } from 'react';
import styles from './SearchBox.module.scss';

export default function SearchBox({
  dispatch,
  field,
  value,
  style,
  placeholder,
}) {
  const ref = useRef();
  function dispatcher(e) {
    dispatch({
      field,
      value: e.target.value,
    });
  }
  return (
    <div style={{
      alignItems: 'center', display: 'flex', minWidth: 100, ...style,
    }}
    >
      <input
        ref={ref}
        className={styles.searchSection}
        type="text"
        placeholder={placeholder}
        name="search"
        defaultValue={value}
        onChange={dispatcher}
      />
    </div>
  );
}
