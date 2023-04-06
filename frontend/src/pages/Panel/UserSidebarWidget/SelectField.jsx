import React, { useState } from 'react';
import { BsChevronRight } from 'react-icons/bs';
import { PngImags } from '../../../helpers/images';
import styles from './SelectField.module.scss';

export default function SelectField(props) {
  return (
    <div
      style={props.style}
    >
      {props.list.map((i) => (
        <div
          key={i.id}
          className={`${props.default.id !== i.id ? styles.containerSelected : styles.container}`}
          onClick={() => props.onSelect(i)}
        >
          <div className={styles.wrapper}>
            <img className={styles.image} alt="profile" src={PngImags.shop} />
            <div className={styles.title}>
              <div className={styles.shopName}>{i.name}</div>
              <div className={`${styles.status} ${props.default.id !== i.id ? styles.statusSelected : ''}`}>
                {props.default.id === i.id ? 'Current shop' : 'Choose'}
              </div>
            </div>
          </div>
          {props.default.id !== i.id && <BsChevronRight size={20} style={{ marginRight: 10, color: '#2563EB' }} />}
        </div>
      ))}
    </div>
  );
}
