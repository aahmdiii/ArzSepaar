import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import PropTypes from 'prop-types';
import styles from './index.module.scss';
import ToggleSwitch from '../../../Panel/PanelContent/ToggleSwitch';
import { IMG } from '../../../../helpers/images';

function ItemCoin({
  list, coin, changeStatusCoin,
}) {
  const [cList, setCList] = useState(list);
  return (
    <Button
      variant="outlined"
      colorText="black"
      className={`${styles.options} ${cList[coin].active === true ? styles.selected : styles.unselected}`}
      key={cList[coin].currency_id}
      id={cList[coin].currency_name}
      onClick={() => {
        const data = {
          [coin]: {
            active: !cList[coin].active,
          },
        };
        setCList(() => [...cList, data]);
        changeStatusCoin();
      }}
    >
      <img
        src={IMG[cList[coin].currency_name]}
        alt={IMG[cList[coin].currency_name]}
      />
      <span>{cList[coin].currency_name}</span>
    </Button>
  );
}

export default function ConfigContainer({
  title, list, changeCoinStatus,
}) {
  const [sectionStatus, setStatus] = useState(true);
  const [cList, setCList] = useState(list);
  const { t } = useTranslation();

  if (!cList) return;
  // eslint-disable-next-line consistent-return
  return (
    <div className={styles.container}>
      <div className={styles.titleSection}>
        <div className={styles.title}>
          {title}
        </div>
        <div className={styles.containerStatusSection}>
          <div className={styles.sectionStatusIdentifier}>
            {sectionStatus === true
              ? <span style={{ color: 'gray' }}>{t('setting.on')}</span>
              : <span style={{ color: 'gray' }}>{t('setting.off')}</span>}
          </div>
          <ToggleSwitch
            id={`${title}-status-switch`}
            checked={sectionStatus}
            item={sectionStatus}
            onClick={() => setStatus(!sectionStatus)}
          />
        </div>
      </div>
      <div className={styles.divider} />
      <div className={`
        ${styles.OptionsWrapper} 
        ${(sectionStatus === false ? styles.disabler : '')}
        `}
      >
        {
          cList.length > 1 && Object.keys(cList).map((coin) => (
            <ItemCoin
              list={cList}
              coin={coin}
              setList={setCList}
              changeStatusCoin={() => changeCoinStatus(cList[coin].active, cList[coin].id)}
            />
          ))
        }
      </div>
    </div>
  );
}

ConfigContainer.propTypes = {
  title: PropTypes.string.isRequired,
  list: PropTypes.oneOfType([PropTypes.array]).isRequired,
};

ConfigContainer.dafulatProp = {
  list: [],
  title: '',
};
