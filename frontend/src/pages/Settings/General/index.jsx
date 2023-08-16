import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, TextField } from '@mui/material';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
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
import { generateToken } from '../../../apis';
import { shopsApi } from '../../../services/_shops';
import AlertPopup from '../../Account/General/AlertPopup';

export default function GeneralSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [urlPopup, setUrlPopup] = useState(false);
  const [statusModalIsOpen, setStatusModalIsOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState(-1);
  const [changeName, setChangeName] = useState(false);
  const [fiat, setFiat] = useState();
  const [APIKeyPopup, showApiKeyPopup] = useState(false);
  const { mutate: getProfileInfo, data: profile } = shopsApi.useGetProfile();
  const { t } = useTranslation();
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
        title={t('setting.shopSettings')}
        subTitle={t('setting.changeYourShopName')}
        id="general"
      >
        <div className={styles.divider} />
        <div className={styles.shopTitle}>{t('global.shopName')}</div>
        <div className={styles.shopCaption}>
          {t('setting.nameShownInYourAccount')}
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
          {t('global.edit')}
        </Button>
        <div className={styles.shopTitle}>{t('setting.callbackURL')}</div>
        <div className={styles.shopCaption}>
          {t('setting.URLWillBeCalled')}
        </div>
        <div className={styles.callBack}>
          <TextField variant="filled" disableUnderline disabled label={t('setting.callbackURL')} value={defaultShop?.webhook_url} />
        </div>
        <Button
          variant="text"
          size="small"
          onClick={() => setUrlPopup(true)}
          id="callbackEdit"
        >
          {t('global.edit')}
        </Button>
        <div className={styles.shopTitle}>{t('setting.shopImage')}</div>
        <div className={styles.shopCaption}>{t('setting.imageWillBeDisplayed')}</div>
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
        title={t('setting.defaultCurrency')}
        subTitle={t('setting.usedToShowPrices')}
        id="shopCurrency"
      >
        <div className={styles.defaultCurrencyDropDownContainer}>
          <DropDownMenu itemsList={fiat} dispatch={() => ('moz')} />
        </div>
      </ContainerBox>
      <ContainerBox
        title={t('setting.shopSettings')}
        subTitle={t('setting.findYourShopID')}
        subTitleLink="#"
        subTitleLinkText={t('setting.setUpPayments')}
        id="shopId"
      >
        <div className={styles.divider} />
        <div className={styles.shopTitle}>
          {t('setting.shopID')}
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
            <div className={styles.shopTitle}>{t('setting.API')}</div>
            <div className={styles.shopCaption}>
              {t('setting.requiredToReceiveUpdates')}
              {' '}
              {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
              <a className={styles.links} href="frontend/src/pages/Settings/General/index#">
                {t('setting.checkAPIDocumentation')}
              </a>
            </div>
          </div>
          <Button
            variant="contained"
            size="medium"
            color="greenBtn"
            onClick={() => showApiKeyPopup(true)}
            sx={{ display: { xs: 'none', lg: 'block' }, marginLeft: '10px' }}
          >
            {t('setting.createNewKey')}
          </Button>
        </div>
        <button
          type="button"
          className={styles.shopID}
          onClick={() => copyToClipboard(profile?.data[0].token, 'API Key')}
          id="apiKey"
        >
          <span className={styles.api}>
            {profile?.data[0].token}
          </span>
        </button>
        <Button
          variant="contained"
          size="medium"
          color="greenBtn"
          onClick={() => showApiKeyPopup(true)}
          sx={{ display: { xs: 'block', lg: 'none' } }}
        >
          {t('setting.createNewKey')}
        </Button>
      </ContainerBox>
      {urlPopup && (
        <WithInputPopup
          setIsOpen={setUrlPopup}
          shop={defaultShop}
          title={t('setting.editCallbackURL')}
          open={urlPopup}
          description=""
          defaultInput={defaultShop?.webhook_url}
          placeholder="http://www.example.com"
          minWidth={500}
          notify={notify}
        />
      )}
      {APIKeyPopup && (
        <AlertPopup
          open={APIKeyPopup}
          setIsOpen={showApiKeyPopup}
          title={t('setting.recreateAPIKey')}
          description={t('setting.recreateNewOne')}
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
