import React from 'react';
import { ReactComponent as MagnifierSVG } from '../../media/svg/magnifier.svg';
import styles from './SearchBox.module.scss';

export default function SearchBox({ walletAddress, setWalletAddress, style }) {
  return (
    <div style={{
      alignItems: 'center', display: 'flex', minWidth: 100, ...style,
    }}
    >
      <div className={styles.searchBox}>
        <MagnifierSVG className={styles.iconSearch} />
      </div>
      <input
        className={styles.searchSection}
        type="text"
        placeholder="Wallet address"
        name="search"
        value={walletAddress}
        onChange={(e) => setWalletAddress(e.target.value)}
      />
    </div>
  );
}
