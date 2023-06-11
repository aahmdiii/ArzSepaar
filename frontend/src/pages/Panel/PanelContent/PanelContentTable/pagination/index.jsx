import React from 'react';
import ForwardPng from '../../../../../media/png/forward.png';
import BackwardPng from '../../../../../media/png/backward.png';
import FastForwardPng from '../../../../../media/png/fast-forward.png';
import FastBackwardPng from '../../../../../media/png/fast-backward.png';
import styles from './index.module.scss';

export default function Pagination({ pages, page = 1, setPage }) {
  if (!pages && pages === 0) return null;
  return (
    <div className={styles.paginationContainer}>
      <div className={styles.wrapper}>
        <button type="button" onClick={() => setPage(1)}>
          <img src={FastBackwardPng} alt="FastBackwardPng" className={styles.paginationIconBig} />
        </button>
        <button type="button" onClick={() => setPage(Math.max(page - 1, 1))}>
          <img src={BackwardPng} alt="BackwardPng" className={styles.paginationIcon} />
        </button>
        <div className={styles.paginationPages}>
          {[...Array(Math.min(pages, 15))].map((x, i) => {
            const addPage = page < 8 ? page : Math.max(8, page - pages + 15);
            const newI = page - addPage + i + 1;
            return (
              <button type="button" key={Math.random()} className={`${styles.paginationPage} ${newI === page ? styles.pageSelected : ''}`} onClick={() => setPage(newI)}>
                {newI}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => setPage(Math.min(page + 1, pages))}>
          <img src={ForwardPng} alt="ForwardPng" className={styles.paginationIcon} />
        </button>
        <button type="button" onClick={() => setPage(pages)}>
          <img src={FastForwardPng} alt="FastForwardPng" className={styles.paginationIconBig} />
        </button>
      </div>
    </div>
  );
}
