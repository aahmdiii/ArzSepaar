import React from 'react';
import PropTypes from 'prop-types';
import styles from './Loading.module.scss';

export default function Loading({ className, width }) {
  return (
    <svg className={`${styles.loaderCircular}${className}`} width={width} height={width} viewBox="25 25 50 50">
      <circle className={styles.loaderPath} cx="50" cy="50" r="20" fill="none" strokeWidth="4" strokeMiterlimit="10" />
    </svg>
  );
}
Loading.propTypes = {
  className: PropTypes.string,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};
