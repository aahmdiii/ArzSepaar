import React from 'react';
import styles from './index.module.scss';
import FilterContainer from '../../../../../../components/FilterContainer';
import SearchBox from '../../../../../../components/SearchBox';

export default function Income() {
  return (
    <FilterContainer>
      <div className={styles.search}>
        <div className={styles.searchBox}>
          <SearchBox
            placeholder="ID"
            style={{
              display: 'flex',
              flex: 1,
              marginTop: 10,
            }}
          />
        </div>
        <div className={styles.searchBox}>
          <SearchBox
            placeholder="Amount"
            style={{
              display: 'flex',
              flex: 1,
              marginTop: 10,
            }}
          />
        </div>
        <div className={styles.searchBox}>
          <SearchBox
            placeholder="Email"
            style={{
              display: 'flex',
              flex: 1,
              marginTop: 10,
            }}
          />
        </div>
      </div>
    </FilterContainer>
  );
}
