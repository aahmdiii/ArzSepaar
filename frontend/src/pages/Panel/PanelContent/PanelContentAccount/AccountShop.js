import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setDefault } from "../../../../redux/app.slice";
import CheckCircle from "../../../../media/svg/circle-check-solid.svg";
import Button from "../../../../components/elements/Button";
import ToggleSwitch from "../../../../components/elements/toggle-switch";
import { ToastContainer } from "react-toastify";
import NewShop from "../../../../components/elements/modal-newShop";
import ChangePassword from "../../../../components/elements/modal-password";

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
    <div className="account-shop-container">
      <div className="container-box" style={{ display: "flex", flexDirection: "column" }}>
        <div className="title-style-3">
          Here you can control your existing shops. Choose the one which gonna be opened by default when you login into your account, make them
          inactive if you're no more using some of your shops or create new ones.
        </div>
        <Button title={"Add new shop"} onClick={addNewShop} />
      </div>
      {data?.map((i) => (
        <div key={i.id} className="container-box">
          <div>
            <div className={`title-style-blue-2  ${!i.active && `title-style-disable`}`}>{i.name}</div>
            <div className="title-style-blue-3 cursor-pointer" onClick={() => changeStatus(i, true)}>
              Edit
            </div>
          </div>
          <div className="container-box-items">
            <div className="container-box-item">
              <div className="title-6-sb-4">Default</div>
              {i?.id === defaultShop.id && <CheckCircle className={"check-circle-icon"} />}
              {i?.id !== defaultShop.id && <div className={"check-circle-empty"} onClick={() => setDefaultShop(i)} />}
            </div>
            <div className="container-box-item">
              <div className="title-6-sb-4">Active</div>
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
