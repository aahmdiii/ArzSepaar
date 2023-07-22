import React, { useCallback, useEffect, useState } from 'react';
import { Button, TextField } from '@mui/material';
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import { debounce } from 'lodash';
import CompletedImg from '../../../media/png/check-mark.png';
import InCompletedImg from '../../../media/png/uncheck-mark.png';
import 'react-toastify/dist/ReactToastify.min.css';
import ContainerBox from '../../../components/ContainerBox';
import WithInputPopup from './WithInputPopup';
import styles from './index.module.scss';
import ChangePassword from './ChangePassword';
import ProfilePic from '../../../media/png/shop-icon.png';
import DropDownMenu from '../../Panel/PanelContent/DropDownMenu';
import { generateToken, getProfile } from '../../../apis';
import AlertPopup from '../../Account/General/AlertPopup';

export default function GeneralSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [urlPopup, setUrlPopup] = useState(false);
  const [statusModalIsOpen, setStatusModalIsOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState(-1);
  const [changeName, setChangeName] = useState(false);
  const [fiat, setFiat] = useState();
  const [profile, setProfile] = useState();
  const [APIKeyPopup, showApiKeyPopup] = useState(false);
  const getProfileInfo = () => {
    getProfile().then((res) => setProfile(res[0]));
  };
  useEffect(() => {
    getProfileInfo();
    setFiat([
      { id: 0, value: 'USD', code: null },
    ]);
  }, []);

  const notify = (title = '', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const changeStatus = (i, editName = false) => {
    if (editName) setChangeName(true);
    setSelectedShop(i);
    setStatusModalIsOpen(true);
  };

  useEffect(() => {
    if (!statusModalIsOpen) setChangeName(false);
  }, [statusModalIsOpen]);

  const copyToClipboard = useCallback(
    debounce(
      (text, message) => {
        navigator.clipboard.writeText(text);
        notify(`${message} copied to clipboard`);
      },
      10000,
      { leading: true, trailing: false, maxWait: 10000 },
    ),
    [],
  );

  const recreateHandler = () => {
    showApiKeyPopup(false);
    generateToken().then((res) => {
      if (res.token) {
        getProfileInfo();
        notify('New API Key Created!');
      }
    });
  };
  return (
    <div>
      <ContainerBox
        title="General settings"
        subTitle={"Here you can choose what types of notifications you'd like to receive"}
        id="general"
      >
        <div className={styles.divider} />
        <div className={styles.shopTitle}>Shop name</div>
        <div className={styles.shopCaption}>
          This name will be only shown in your account
        </div>
        <div
          className={`${styles.title} 
           ${!defaultShop.active && styles.disabledTitle}`}
        >
          {defaultShop.name}
        </div>
        <Button
          variant="text"
          size="small"
          onClick={() => changeStatus(defaultShop, true)}
          id="shopNameEdit"
        >
          Edit
        </Button>
        <div className={styles.shopTitle}>Callback URL</div>
        <div className={styles.shopCaption}>
          This is a URL that will be called every time an invoice is updated
        </div>
        <div className={styles.callBack}>
          <TextField variant="filled" disableUnderline disabled label="Callback URL" value={defaultShop?.webhook_url} />
        </div>
        <Button
          variant="text"
          size="small"
          onClick={() => setUrlPopup(true)}
          id="callbackEdit"
        >
          Edit
        </Button>
        <div className={styles.shopTitle}>Shop image</div>
        <div className={styles.shopCaption}>This image will be displayed in your account</div>
        <div className={styles.profileImage}>
          <img
            src={ProfilePic}
            alt={`${defaultShop?.name}-profile`}
            style={{
              width: 80,
              height: 80,
              display: 'flex',
              flexFlow: 'row nowrap',
              marginBottom: '1rem',
              border: '1px solid #c2c2c2',
              borderRadius: 10,
              backgroundColor: 'var(--background-color)',
            }}
          />
          {/* <button type="button" className={styles.action}> */}
          {/*  Upload another image */}
          {/* </button> */}
        </div>
      </ContainerBox>
      <ContainerBox
        title="Default currency"
        subTitle="This will be used to show prices in your shop"
        id="shopCurrency"
      >
        <div className={styles.defaultCurrencyDropDownContainer}>
          <DropDownMenu itemsList={fiat} dispatch={() => ('moz')} />
        </div>
      </ContainerBox>
      <ContainerBox
        title="Shop Settings"
        subTitle="Here you can find your shop ID and API key among with the instructions how to use it."
        subTitleLink="#"
        subTitleLinkText="How to set up payments?"
        id="shopId"
      >
        <div className={styles.divider} />
        <div className={styles.shopTitle}>
          Shop ID
        </div>
        <button
          type="button"
          className={styles.shopID}
          onClick={() => copyToClipboard(defaultShop.id, 'Shop ID')}
        >
          {defaultShop.id}
        </button>
        <div className={styles.divider} />
        <div className={styles.createAPIsection}>
          <div className={styles.createAPIText}>
            <div className={styles.shopTitle}>API Key</div>
            <div className={styles.shopCaption}>
              Required to receive updates on the payment status via API plugins.
              {' '}
              {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
              <a className={styles.links} href="frontend/src/pages/Settings/General/index#">
                Check API documentation.
              </a>
            </div>
          </div>
          <Button
            variant="contained"
            size="medium"
            color="greenBtn"
            onClick={() => showApiKeyPopup(true)}
          >
            Create new key
          </Button>
        </div>
        <button
          type="button"
          className={styles.shopID}
          onClick={() => copyToClipboard(profile?.token, 'API Key')}
          id="apiKey"
        >
          <span className={styles.api}>
            {profile?.token}
          </span>
        </button>
        <button className={styles.button} type="button">
          Create new key
        </button>
      </ContainerBox>
      {urlPopup && (
        <WithInputPopup
          setIsOpen={setUrlPopup}
          shop={defaultShop}
          title="Edit Callback URL"
          open={urlPopup}
          description=""
          defaultInput={defaultShop?.webhook_url}
          placeholder="http://www.example.com"
          minWidth={500}
          notify={notify}
        />
      )}
      <ToastContainer hideProgressBar closeButton={false} />
      {APIKeyPopup && (
        <AlertPopup
          open={APIKeyPopup}
          setIsOpen={showApiKeyPopup}
          title="Recreate API Key"
          description="Are you sure you want to permanently delete this api key and recreate a new one?"
          confirm={recreateHandler}
          cancel
        />
      )}
      {statusModalIsOpen
        && (
          <ChangePassword
            open={statusModalIsOpen}
            setIsOpen={setStatusModalIsOpen}
            shop={selectedShop}
            changeName={changeName}
            defaultShop={defaultShop}
          />
        )}
    </div>
  );
}
