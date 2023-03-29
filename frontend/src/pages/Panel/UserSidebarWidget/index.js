import React, {useEffect, useState} from "react";
import {PngImags} from "../../../helpers/images";
import {useSelector, useDispatch} from "react-redux";
import {setDefault} from "../../../redux/app.slice";
import Button from "../../../components/elements/Button";
import Modal from "../Modal";
import SelectField from "./SelectField";
import NewShop from "../NewShop";
import styles from "./index.module.scss";

export default function UserSidebarWidget({mobile}) {
  const dispatch = useDispatch();
  const [modalVis, setModalVis] = useState(false);
  const [newShopModalIsOpen, setNewShopModalIsOpen] = useState(false);
  const shopList = useSelector((state) => state.app.allShops);
  const {defaultShop} = useSelector((state) => state.app);

  const AddNewShopHandler = () => {
    setModalVis(false);
    setNewShopModalIsOpen(true);
  };

  const onSelect = (i) => {
    dispatch(setDefault(i));
  };

  return (
    <div>
      <div className={`${mobile ? styles.userSidebarWidgetContainerMobile : styles.userSidebarWidgetContainer}`} onClick={() => setModalVis(true)}>
        <img className={styles.userWidgetImage} alt="profile" src={PngImags.shop}/>
        <div className={styles.userWidgetText}>
          <p>{defaultShop?.name}</p>
          <p className={styles.userWidgetTextBlue}>Switch account</p>
        </div>
      </div>
      {modalVis && (
        <Modal setIsOpen={setModalVis}>
          <div>
            <div className={styles.textTitle}>Switch account</div>
            <div className={styles.text} style={{marginLeft: 0}}>
              Here you can switch between your shops or add a new one. You can see and edit your shops any time from Account settings in the menu
              section.
            </div>
            <SelectField list={shopList} style={{marginBottom: 10, marginTop: 20}} default={defaultShop} onSelect={onSelect}/>
            <Button title={"Add new shop"} style={{marginTop: 20, paddingRight: 18, paddingLeft: 18}} onClick={AddNewShopHandler}/>
          </div>
        </Modal>
      )}
      {newShopModalIsOpen && <NewShop setIsOpen={setNewShopModalIsOpen}/>}
    </div>
  );
};
