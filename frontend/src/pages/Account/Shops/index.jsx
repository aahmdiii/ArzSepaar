import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import { setDefault } from '../../../redux/app.slice';
import { updateShops } from '../../../apis';
import { ReactComponent as CheckCircle } from '../../../media/svg/circle-check-solid.svg';
import Button from '../../../components/Button';
import ToggleSwitch from '../../Panel/PanelContent/ToggleSwitch';
import NewShop from '../../Panel/NewShop';
import ChangePassword from '../../Settings/General/ChangePassword';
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

  const setDefaultShop = (shop) => {
    updateShops(shop.id)
      .then((res) => res).catch((e) => e);
    if (shop.active) dispatch(setDefault(shop));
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
          Edit
        </button>
      </div>
      <div className={styles.optionsWrapper}>
        <div className={styles.option}>
          <div className={styles.itemTitle}>
            Default
            {i?.id === defaultShop.id && <CheckCircle />}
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
          </div>
        </div>
        <div className={styles.option}>
          <div className={styles.itemTitle}>Active</div>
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
          Here you can control your existing shops. Choose the one which gonna be opened by
          default when you login into your account, make them
          inactive if you&apos;re no more using some of your shops or create new ones.
        </div>
        <div className={styles.button}>
          <Button
            title="Add new shop"
            onClick={addNewShop}
            style={
              {
                backgroundColor: '#65B567',
                color: '#fff',
                height: 42,
              }
            }
          />
        </div>
      </div>
      <CardRenderer />
      <ToastContainer hideProgressBar closeButton={false} />
      {newShopModalIsOpen
        && <NewShop setIsOpen={setNewShopModalIsOpen} open={newShopModalIsOpen} />}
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
