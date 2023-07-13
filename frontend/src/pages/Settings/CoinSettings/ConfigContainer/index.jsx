import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import styles from './index.module.scss';
import ToggleSwitch from '../../../Panel/PanelContent/ToggleSwitch';
import { IMG } from '../../../../helpers/images';
import { setCommission } from '../../../../apis';

function ItemGen({
  list, coin,
}) {
  const { defaultShop } = useSelector((state) => state.app);
  const [cList, setCList] = useState(list);
  const [selected, setSelected] = useState(list[coin].active);

  function onClickHandler() {
    // eslint-disable-next-line array-callback-return,no-param-reassign
    list = list.filter((f) => {
      if (f.id === cList[coin].id) {
        // eslint-disable-next-line no-param-reassign
        f.active = !!f.active;
        return true;
      }
      return true;
    });
    console.log(list, 'list');
    setCommission(defaultShop.id, {
      id: cList[coin].id,
      active: !cList[coin].active,
    }).then((res) => {
      if (res.request.status === 200) setSelected(!selected);
    });
  }
  return (
    <button
      type="button"
      className={`${styles.options} ${selected === true ? styles.selected : ''}`}
      key={cList[coin].currency_id}
      onClick={() => {
        const data = {
          [coin]: {
            active: !cList[coin].active,
          },
        };
        setCList(() => [...cList, data]);
        onClickHandler();
      }}
    >
      <img
        src={IMG[cList[coin].currency_name]}
        alt={IMG[cList[coin].currency_name]}
      />
      <span>{cList[coin].currency_name}</span>
    </button>
  );
}

export default function ConfigContainer({
  title, list,
}) {
  const [sectionStatus, setStatus] = useState(true);
  const [cList, setCList] = useState(list);

  if (!cList) return;
  // eslint-disable-next-line consistent-return
  return (
    <div className={styles.container}>
      <div className={styles.titleSection}>
        <div className={styles.title}>
          {title}
        </div>
        <div className={styles.containerStatusSection}>
          {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
          {/* { !readOnly */}
          {/*   && ( */}
          {/*     <button */}
          {/*       type="button" */}
          {/*       onClick={ */}
          {/*     () => setIsOpen(true) */}
          {/*   } */}
          {/*     > */}
          {/*       Edit */}
          {/*     </button> */}
          {/*   )} */}
          <div className={styles.sectionStatusIdentifier}>
            {sectionStatus === true
              ? <span style={{ color: 'gray' }}>On</span>
              : <span style={{ color: 'gray' }}>Off</span>}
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
            <ItemGen
              list={cList}
              coin={coin}
              setList={setCList}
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
