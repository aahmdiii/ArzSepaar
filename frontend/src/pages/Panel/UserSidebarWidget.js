import React, {useEffect, useState} from "react";
import {PngImags} from "../../helpers/images";
import {useSelector, useDispatch} from "react-redux";
import {setDefault} from "../../redux/app.slice";
import Button from "../../components/elements/Button";
import Modal from "../../components/elements/modal";
import SelectField from "../../components/elements/select-field";
import NewShop from "../../components/elements/modal-newShop";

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
      <div className={`${mobile ? "user-sidebar-widget-container-mobile" : "user-sidebar-widget-container"}`} onClick={() => setModalVis(true)}>
        <img className="user-widget-image" alt="profile" src={PngImags.shop}/>
        <div className="user-widget-text">
          <p>{defaultShop?.name}</p>
          <p className="user-widget-text-blue">Switch account</p>
        </div>
      </div>
      {modalVis && (
        <Modal setIsOpen={setModalVis}>
          <div>
            <div className="title-style-1">Switch account</div>
            <div className="title-6" style={{marginLeft: 0}}>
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
