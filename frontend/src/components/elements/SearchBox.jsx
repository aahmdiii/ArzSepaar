import React, { useRef } from 'react';
import styles from './SearchBox.module.scss';

export default function SearchBox({
  walletSearch,
  setWalletSearch,
  style,
  placeholder,
}) {
  const ref = useRef();
  const func = () => {
    setWalletSearch(ref.current.value);
  };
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
        defaultValue={walletSearch}
        onChange={func}
      />
    </div>
  );
}
