import React, { useState } from 'react';
import { HiOutlineEyeOff, HiOutlineEye } from 'react-icons/hi';
import styles from './InputField.module.scss';

export default function InputField({
  title = '',
  placeholder = 'Shop Example',
  value,
  setValue,
  style,
  isPassword,
  isNumber,
  readOnly,
}) {
  const [isHidden, setHidden] = useState(true);
  return (
    <div className={styles.inputFieldContainer} style={style}>
      <div className={styles.title}>
        {title}
      </div>
      <div className={styles.wrapper}>
        <input
          className={styles.inputSection}
          defaultValue={value}
          readOnly={readOnly}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          type={isNumber ? 'number' : isPassword && isHidden ? 'password' : 'text'}
        />
        {isPassword && isHidden && (
        <HiOutlineEyeOff
          size={20}
          onClick={() => setHidden(false)}
          className={styles.pointer}
        />
        )}
        {isPassword && !isHidden && (
        <HiOutlineEye
          size={20}
          onClick={() => setHidden(true)}
          className={styles.pointer}
        />
        )}
      </div>
    </div>
  );
}
