import React from 'react';
import { BsChevronRight } from 'react-icons/bs';
import { useTranslation } from 'react-i18next';
import { PngImags } from '../../../../helpers/images';
import styles from './index.module.scss';

export default function SelectField(props) {
  const { t } = useTranslation();
  const {
    style, list, onSelect, defaultShop,
  } = props;
  return (
    <div
      style={style}
    >
      {list.map((i) => (
        <button
          key={i.id}
          className={`${defaultShop.id !== i.id ? styles.containerSelected : styles.container}`}
          onClick={() => onSelect(i)}
          type="button"
          id={i.name}
        >
          <div className={styles.wrapper}>
            <img className={styles.image} alt="profile" src={PngImags.shop} />
            <div className={styles.title}>
              <div className={styles.shopName}>{i.name}</div>
              <div className={`${styles.status} ${defaultShop.id !== i.id ? styles.statusSelected : ''}`}>
                {defaultShop.id === i.id ? t('switchShop.currentShop') : t('switchShop.chooseShop')}
              </div>
            </div>
          </div>
          {defaultShop.id !== i.id && <BsChevronRight size={20} style={{ marginRight: 10, color: '#2563EB' }} />}
        </button>
      ))}
    </div>
  );
}
