import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setDefault } from "../../../../../redux/app.slice";
import CheckCircle from "../../../../../media/svg/circle-check-solid.svg";
import Button from "../../../../../components/elements/Button";
import ToggleSwitch from "../../ToggleSwitch";
import { ToastContainer } from "react-toastify";
import NewShop from "../../../NewShop";
import ChangePassword from "./ChangePassword";
import styles from "./index.module.scss";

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
    <div className={styles.accountShopContainer}>
      <div className={`${styles.containerBox} ${styles.wrapper}`}>
        <div className={styles.titleStyle3}>
          Here you can control your existing shops. Choose the one which gonna be opened by default when you login into your account, make them
          inactive if you're no more using some of your shops or create new ones.
        </div>
        <Button title={"Add new shop"} onClick={addNewShop} />
      </div>
      {data?.map((i) => (
        <div key={i.id} className={`${styles.containerBox} ${styles.box}`} >
          <div>
            <div className={`${styles.titleStyleBlue2}  ${!i.active && styles.titleStyleDisable}`}>{i.name}</div>
            <div className={styles.titleStyleBlue3} onClick={() => changeStatus(i, true)}>
              Edit
            </div>
          </div>
          <div className={styles.containerBoxItems}>
            <div className={styles.containerBoxItem}>
              <div className={styles.title6Sb4}>Default</div>
              {i?.id === defaultShop.id && <CheckCircle className={styles.checkCircleIcon} />}
              {i?.id !== defaultShop.id && <div className={styles.checkCircleEmpty} onClick={() => setDefaultShop(i)} />}
            </div>
            <div className={styles.containerBoxItem}>
              <div className={styles.title6Sb4}>Active</div>
              <ToggleSwitch id={i.id} item={i} checked={i.active} onClick={() => changeStatus(i)} />
            </div>
          </div>
        </div>
      ))}

      <ToastContainer hideProgressBar={true} closeButton={false} />
      {newShopModalIsOpen && <NewShop setIsOpen={setNewShopModalIsOpen} />}
      {statusModalIsOpen && <ChangePassword setIsOpen={setStatusModalIsOpen} shop={selectedShop} changeName={changeName} defaultShop={defaultShop} />}
    </div>
  );
};
