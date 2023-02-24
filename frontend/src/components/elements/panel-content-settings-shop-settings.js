import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { ToastContainer, toast } from "react-toastify";
import CompletedImg from "../../media/png/check-mark.png";
import InCompletedImg from "../../media/png/uncheck-mark.png";
import "react-toastify/dist/ReactToastify.min.css";
import { debounce } from "lodash";
import { getProfile } from "../../apis";
import { getStore } from "../../configs/urls";
import Button from "./button";
import ContainerBox from "./container-box";
import InputField from "./input-field";
import ChangePassword from "./modal-password";
import WithInputPopup from "./modal-with-input";

const SettingsShopSettings = () => {
  const { defaultShop } = useSelector((state) => state.app);
  const [urlPopup, setUrlPopup] = useState(false);

  const notify = (title = "", status = true) =>
    toast(title, {
      icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
    });

  const copyToClipboard = useCallback(
    debounce(
      (text) => {
        navigator.clipboard.writeText(text);
        notify("Shop ID copied to clipboard");
      },
      10000,
      { leading: true, trailing: false, maxWait: 10000 }
    ),
    []
  );
  return (
    <div>
      <ContainerBox title={"General settings"} subTitle={"Here you can choose what types of notifications you'd like to receive"} id="general">
        <div className="divider" />
        <div className="title-style-2">Shop name</div>
        <div className="title-style-3">This name will be only shown in your account</div>
        <div style={{ width: "30%", minWidth: 185 }}>
          <InputField title={"Shop name"} placeholder={defaultShop?.name} readOnly={true} />
        </div>
        {/* <div className='title-style-2'>Profile image</div>
                <div className='title-style-3'>This image will be displayed in your account</div>
                <img
                    className="user-image"
                    alt="profile"
                    src="https://cms-assets.tutsplus.com/uploads/users/810/profiles/19338/profileImage/profile-square-extra-small.png"
                />
                <div className='title-style-blue-3'>Upload another image</div>
                <Button title={"Save"} fill={true} /> */}
      </ContainerBox>
      <ContainerBox title={"Shop ID"} subTitle={"Here you can find your shop ID a mong with the instructions how to use it"} id="shopId">
        <div className="title-style-blue-2" onClick={() => copyToClipboard(defaultShop.id)}>
          {defaultShop.id}
        </div>
        <div className="title-style-blue-3">How to setup payments?</div>
      </ContainerBox>
      <ContainerBox title={"Financial settings"} subTitle={"Here you can choose what types of notifications you'd like to receive"} id="financial">
        <div className="divider" />
        <div className="title-style-2">Callback URL</div>
        <div style={{ width: "70%", minWidth: 190 }}>
          <InputField title={"Callback URL"} placeholder={defaultShop?.webhook_url} wide={true} readOnly={true} />
        </div>
        <div className="title-style-blue-3 cursor-pointer" style={{ margin: 10 }} onClick={() => setUrlPopup(true)}>
          Edit
        </div>
        {/* <div className="title-style-2">Minimum amount for withdrawal from hedge fund</div>
        <InputField title={"Hedge fund min amount"} value={"10000"} wide={true} />
        <Button title={"Save"} fill={true} /> */}
      </ContainerBox>
      {urlPopup && (
        <WithInputPopup
          setIsOpen={setUrlPopup}
          shop={defaultShop}
          title={"Edit Callback URL"}
          description={""}
          defaultInput={defaultShop?.webhook_url}
          placeholder={"http://www.example.com"}
          minWidth={500}
          notify={notify}
        />
      )}
      <ToastContainer hideProgressBar={true} closeButton={false} />
    </div>
  );
};

export default SettingsShopSettings;
