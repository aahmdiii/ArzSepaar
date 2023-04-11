import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import { setDefault } from '../../../../../redux/app.slice';
import CheckCircle from '../../../../../media/svg/circle-check-solid.svg';
import Button from '../../../../../components/elements/Button';
import ToggleSwitch from '../../ToggleSwitch';
import NewShop from '../../../NewShop';
import ChangePassword from './ChangePassword';
import styles from './index.module.scss';

export default function AccountShop() {
  const dispatch = useDispatch();
  const data = useSelector((state) => state.app.allShops);
  const [newShopModalIsOpen, setNewShopModalIsOpen] = useState(false);
  const [statusModalIsOpen, setStatusModalIsOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState(-1);
  const [changeName, setChangeName] = useState(false);
  const { defaultShop } = useSelector((state) => state.app);

  const addNewShop = () => {
    setNewShopModalIsOpen(true);
  };

  const changeStatus = (i, editName = false) => {
    if (editName) setChangeName(true);
    setSelectedShop(i);
    setStatusModalIsOpen(true);
  };

  const setDefaultShop = (i) => {
    dispatch(setDefault(i));
  };

  useEffect(() => {
    if (!statusModalIsOpen) setChangeName(false);
  }, [statusModalIsOpen]);

  return (
    <div className={styles.container}>
      <div className={`${styles.cardWrapper} ${styles.columnar}`}>
        <div className={styles.description}>
          Here you can control your existing shops. Choose the one which gonna be opened by
          default when you login into your account, make them
          inactive if you&apos;re no more using some of your shops or create new ones.
        </div>
        <Button title="Add new shop" onClick={addNewShop} />
      </div>
      {data?.map((i) => (
        <div key={i.id} className={`${styles.cardWrapper} ${styles.box}`}>
          <div>
            <div className={`${styles.title}  ${!i.active && styles.disabledTitle}`}>{i.name}</div>
            <button type="button" className={styles.action} onClick={() => changeStatus(i, true)}>
              Edit
            </button>
          </div>
          <div className={styles.optionsWrapper}>
            <div className={styles.option}>
              <label className={styles.itemTitle} htmlFor={i.id}>
                Default
                {i?.id === defaultShop.id && <CheckCircle className={styles.checkCircleIcon} />}
                {
                  i?.id !== defaultShop.id
                  && (
                  <input
                    id={i.id}
                    className={styles.checkCircleEmpty}
                    onClick={() => setDefaultShop(i)}
                    type="button"
                  />
                  )
                }
              </label>
            </div>
            <div className={styles.option}>
              <div className={styles.itemTitle}>Active</div>
              <ToggleSwitch id={i.id} item={i} checked={i.active} onClick={() => changeStatus(i)} />
            </div>
          </div>
        </div>
      ))}

      <ToastContainer hideProgressBar closeButton={false} />
      {newShopModalIsOpen && <NewShop setIsOpen={setNewShopModalIsOpen} />}
      {statusModalIsOpen
        && (
          <ChangePassword
            setIsOpen={setStatusModalIsOpen}
            shop={selectedShop}
            changeName={changeName}
            defaultShop={defaultShop}
          />
        )}
    </div>
  );
}
