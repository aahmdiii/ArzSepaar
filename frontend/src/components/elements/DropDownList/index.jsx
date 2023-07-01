import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { ReactComponent as ArrowDown } from '../../../media/svg/Arrow-down.svg';
import styles from './index.module.scss';

export default function DropDownList({
  className,
  title,
  list,
  setTitle,
  id,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [headerTitle, setHeaderTitle] = useState(title);
  const ddWrapperRef = useRef();

  const dropdownOnClickHandler = (item) => {
    setHeaderTitle(item.title || item.name);
    setTitle(item);
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const checkIfClickedOutside = (e) => {
      if (isOpen && ddWrapperRef.current && !ddWrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', checkIfClickedOutside);
    return () => {
      document.removeEventListener('mousedown', checkIfClickedOutside);
    };
  }, [isOpen]);

  return (
    <button type="button" className={`${styles.wrapper} ${className}`} ref={ddWrapperRef} id={id}>
      <button type="button" className={styles.listHead} onClick={() => setIsOpen(!isOpen)}>
        <div>
          <div className={styles.title}>{headerTitle}</div>
        </div>
        <ArrowDown className={styles.arrow} />
      </button>
      <div className={`${styles.optionsWrapper} ${isOpen ? styles.showDd : ''}`}>
        {list?.map((item) => (
          <button
            type="button"
            className={`${styles.option} ${styles.title}`}
            onClick={() => (item.id === 5 ? null : dropdownOnClickHandler(item))}
            key={item.id}
            id={item.id}
          >
            {item.title || item.name}
          </button>
        ))}
      </div>
    </button>
  );
}

DropDownList.propTypes = {
  className: PropTypes.string,
  title: PropTypes.string,
  list: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  setTitle: PropTypes.func,
  id: PropTypes.number,
};

DropDownList.defaultProps = {
  className: '',
  title: '',
  list: [],
  setTitle: () => {},
  id: 0,
};
