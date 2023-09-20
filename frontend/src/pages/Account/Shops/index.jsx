import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, CircularProgress, Typography } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { setDefault } from '../../../redux/app.slice';
import { ReactComponent as CheckCircle } from '../../../media/svg/circle-check-solid.svg';
import ToggleSwitch from '../../Panel/PanelContent/ToggleSwitch';
import NewShop from '../../Panel/NewShop';
import ChangePassword from '../../Settings/General/ChangePassword';
import styles from './index.module.scss';
import { shopsApi } from '../../../services/_shops';

export default function AccountShop() {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.app.allShops);
  const [newShopModalIsOpen, setNewShopModalIsOpen] = useState(false);
  const [statusModalIsOpen, setStatusModalIsOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState(-1);
  const [changeName, setChangeName] = useState(false);
  const { defaultShop } = useSelector((state) => state.app);
  const { t } = useTranslation();
  const addNewShop = () => {
    setNewShopModalIsOpen(true);
  };

  const {
    mutate: defaultShopUpdate,
    isLoading: defaultLoading,
  } = shopsApi.useDefaultShop();
  const [targetShopId, setTargetShopId] = useState();
  const changeStatus = (i, editName = false) => {
    if (editName) setChangeName(true);
    setSelectedShop(i);
    setStatusModalIsOpen(true);
  };

  const setDefaultShop = (shop) => {
    setTargetShopId(shop.id);
    console.log(shop.id);
    defaultShopUpdate({}, {
      onSuccess: () => {
        toast.success(`${t('message.Default shop is changed')}`);
        dispatch(setDefault(shop));
      },
      onError: () => {
        toast.error(`${t('message.Default shop isn\'t changed, please try again!')}`);
      },
    });
  };

  useEffect(() => {
    if (!statusModalIsOpen) setChangeName(false);
  }, [statusModalIsOpen]);

  function compare(a, b) {
    if (a.name < b.name) {
      return -1;
    }
    if (a.name > b.name) {
      return 1;
    }
    return 0;
  }

  const CardRenderer = () => [...data]?.sort(compare).map((i) => (
    <div key={i.id} className={`${styles.cardWrapper} ${styles.box}`}>
      <div>
        <div className={`${styles.title}  ${!i.active && styles.disabledTitle}`}>{i.name}</div>
        <button id={i.name} type="button" className={styles.action} onClick={() => changeStatus(i, true)}>
          {t('global.edit')}
        </button>
      </div>
      <div className={styles.optionsWrapper}>
        <div className={styles.option}>
          <div className={styles.itemTitle}>
            {t('account.default')}
            {i?.id === defaultShop.id && <CheckCircle />}
            {
              (i?.id !== defaultShop.id)
              && (
                defaultLoading && i?.id === targetShopId
                  ? <CircularProgress color="success" size={20} sx={{ marginLeft: '5px' }} />
                  : (
                    <input
                      id={i.id}
                      className={styles.checkCircleEmpty}
                      onClick={() => setDefaultShop(i)}
                      type="button"
                    />
                  )
              )
            }
          </div>
        </div>
        <div className={styles.option}>
          <div className={styles.itemTitle}>{t('account.active')}</div>
          <ToggleSwitch
            id={Math.random()}
            item={i}
            checked={i.active}
            onClick={() => changeStatus(i)}
          />
        </div>
      </div>
    </div>
  ));

  return (
    <div className={styles.container}>
      <div className={`${styles.cardWrapper} ${styles.columnar}`}>
        <div className={styles.description}>
          {t('account.controlYourExistingShops')}
        </div>
        <div className={styles.button}>
          <Button variant="contained" color="greenBtn" onClick={addNewShop} sx={{ whiteSpace: 'nowrap', padding: '7px 15px', marginTop: '0' }}>
            <Typography variant="smallMedium" color="#F1F5F9">
              {t('global.addNewShop')}
            </Typography>
          </Button>
        </div>
      </div>
      <CardRenderer />
      {newShopModalIsOpen
        && (
        <NewShop setIsOpen={setNewShopModalIsOpen} open={newShopModalIsOpen} />
        )}
      {statusModalIsOpen
        && (
          <ChangePassword
            setIsOpen={setStatusModalIsOpen}
            open={statusModalIsOpen}
            shop={selectedShop}
            changeName={changeName}
            defaultShop={defaultShop}
          />
        )}
    </div>
  );
}
