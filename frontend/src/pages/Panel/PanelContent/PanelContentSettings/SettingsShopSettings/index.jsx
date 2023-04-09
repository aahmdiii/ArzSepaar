import React, { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import { debounce } from 'lodash';
import CompletedImg from '../../../../../media/png/check-mark.png';
import InCompletedImg from '../../../../../media/png/uncheck-mark.png';
import 'react-toastify/dist/ReactToastify.min.css';
import ContainerBox from '../../../../../components/elements/ContainerBox';
import InputField from '../../../../../components/elements/InputField';
import WithInputPopup from './WithInputPopup';
import styles from './index.module.scss';

export default function SettingsShopSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [urlPopup, setUrlPopup] = useState(false);

  const notify = (title = '', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const copyToClipboard = useCallback(
    debounce(
      (text) => {
        navigator.clipboard.writeText(text);
        notify('Shop ID copied to clipboard');
      },
      10000,
      { leading: true, trailing: false, maxWait: 10000 },
    ),
    [],
  );
  return (
    <div>
      <ContainerBox
        title="General settings"
        subTitle={"Here you can choose what types of notifications you'd like to receive"}
        id="general"
      >
        <div className={styles.divider} />
        <div className={styles.shopTitle}>Shop name</div>
        <div className={styles.shopCaption}>This name will be only shown in your account</div>
        <div className={styles.shopName}>
          <InputField title="Shop name" placeholder={defaultShop?.name} readOnly />
        </div>
      </ContainerBox>
      <ContainerBox
        title="Shop ID"
        subTitle="Here you can find your shop ID a mong with the instructions how to use it"
        id="shopId"
      >
        <button type="button" className={styles.shopID} onClick={() => copyToClipboard(defaultShop.id)}>
          {defaultShop.id}
        </button>
        <div className={styles.shopIDAction}>How to setup payments?</div>
      </ContainerBox>
      <ContainerBox
        title="Financial settings"
        subTitle={"Here you can choose what types of notifications you'd like to receive"}
        id="financial"
      >
        <div className={styles.divider} />
        <div className={styles.shopTitle}>Callback URL</div>
        <div className={styles.url}>
          <InputField title="Callback URL" placeholder={defaultShop?.webhook_url} wide readOnly />
        </div>
        <button type="button" className={`${styles.shopIDAction} ${styles.edit}`} onClick={() => setUrlPopup(true)}>
          Edit
        </button>
      </ContainerBox>
      {urlPopup && (
        <WithInputPopup
          setIsOpen={setUrlPopup}
          shop={defaultShop}
          title="Edit Callback URL"
          description=""
          defaultInput={defaultShop?.webhook_url}
          placeholder="http://www.example.com"
          minWidth={500}
          notify={notify}
        />
      )}
      <ToastContainer hideProgressBar closeButton={false} />
    </div>
  );
}
