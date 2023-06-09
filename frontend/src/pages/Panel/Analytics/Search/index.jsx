import React from 'react';
import styles from './index.module.scss';
// import DropDownList from '../../../components/elements/DropDownList';

export default function Search({ children }) {
  return (
    <div className={styles.filter}>
      {/* <div className={styles.filterSection}> */}
      {/*  <DropDownList /> */}
      {/*  <button className={styles.button} type="button">Today</button> */}
      {/*  <button className={styles.button} type="button">This week</button> */}
      {/*  <button className={styles.button} type="button">This month</button> */}
      {/*  <button className={styles.button} type="button">All time</button> */}
      {/* </div> */}
      <div className={styles.children}>
        {children}
      </div>
    </div>
  );
}
