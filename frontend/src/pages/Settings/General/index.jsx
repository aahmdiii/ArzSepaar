import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  TextField,
  Typography,
} from '@mui/material';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { debounce } from 'lodash';
import CompletedImg from '../../../media/png/check-mark.png';
import InCompletedImg from '../../../media/png/uncheck-mark.png';
import 'react-toastify/dist/ReactToastify.min.css';
import ContainerBox from '../../../components/ContainerBox';
import WithInputPopup from './WithInputPopup';
import ChangePassword from './ChangePassword';
import { ReactComponent as CopyIcon } from '../../../media/svg/copyMini.svg';
import DropDownMenu from '../../../components/DropDownMenu';
import { shopsApi } from '../../../services/_shops';
import AlertPopup from './AlertPopup';
import Description from '../../../components/Description';

export default function GeneralSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [urlPopup, setUrlPopup] = useState(false);
  const [statusModalIsOpen, setStatusModalIsOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState(-1);
  const [changeName, setChangeName] = useState(false);
  const [fiat, setFiat] = useState();
  const [APIKeyPopup, showApiKeyPopup] = useState(false);
  const { mutate: getProfileInfo, data: profile } = shopsApi.useGetProfile();
  const { mutate: generateReferrals, isLoading: loading } = shopsApi.useGenerateToken();
  const { t } = useTranslation();
  useEffect(() => {
    getProfileInfo();
    setFiat([
      { id: 0, value: 'USD', code: null },
    ]);
  }, []);

  const notify = (title = '', status = true) => {
    if (status) {
      toast.success(title, {
        icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
      });
    } else if (!status) {
      toast.error(title, {
        icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
      });
    }
  };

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
    generateReferrals({}, {
      onSuccess: () => {
        getProfileInfo();
        notify('New API Key Created!', true);
      },
      onError: () => notify('New API Key not Created!', false),
    });
  };
  return (
    <Box>
      <ContainerBox
        title={t('setting.shopSettings')}
        subTitle={<Typography variant="smallMedium" color="grayText.secondary" sx={{ opacity: '0.6' }}>{t('setting.changeYourShopName')}</Typography>}
        id="general"
      >
        <Divider sx={{ width: 'calc(100% + 40px)', marginLeft: '-20px', marginBottom: '20px' }} />
        <Box display="flex" flexDirection="column">
          <Typography variant="largeBold" color="grayText.primary" sx={{ marginBottom: '7px' }}>{t('global.shopName')}</Typography>
          <Typography variant="smallMedium" color="grayText.secondary" mb="20px" textAlign="left" sx={{ opacity: '0.6' }}>
            {t('setting.nameShownInYourAccount')}
          </Typography>
        </Box>
        <Box display="flex" flexDirection="column" mb="20px">
          <Typography
            variant="xLarge"
            color="greenBtn.main"
            alignItems="left"
            sx={{ marginBottom: '11px' }}
            style={!defaultShop.active ? { color: '#94a3b8' } : {}}
          >
            {defaultShop.name}
          </Typography>
          <Box>
            <Button
              variant="text"
              size="small"
              onClick={() => changeStatus(defaultShop, true)}
              id="shopNameEdit"
            >
              {t('global.edit')}
            </Button>
          </Box>
        </Box>
        <Box display="flex" flexDirection="column">
          <Typography variant="largeBold" color="grayText.primary" sx={{ marginBottom: '7px' }}>{t('setting.callbackURL')}</Typography>
          <Typography variant="smallMedium" color="grayText.secondary" mb="20px" textAlign="left" sx={{ opacity: '0.6' }}>
            {t('setting.URLWillBeCalled')}
          </Typography>
          <Box mb="12px" sx={{ width: { xs: '90%', sm: '60%' } }}>
            <TextField variant="filled" disableUnderline disabled label={t('setting.callbackURL')} value={defaultShop?.webhook_url} />
          </Box>
          <Button
            variant="text"
            size="small"
            onClick={() => setUrlPopup(true)}
            id="callbackEdit"
          >
            {t('global.edit')}
          </Button>
        </Box>
      </ContainerBox>
      <ContainerBox
        title={t('setting.defaultCurrency')}
        subTitle={<Typography variant="smallMedium" color="grayText.secondary" sx={{ opacity: '0.6' }}>{t('setting.usedToShowPrices')}</Typography>}
        id="shopCurrency"
      >
        <Box sx={{ width: { xs: '90%', sm: '20%' } }}>
          <DropDownMenu itemsList={fiat} dispatch={() => ('moz')} />
        </Box>
      </ContainerBox>
      <ContainerBox
        title={t('setting.shopSettings')}
        subTitle={<Typography variant="smallMedium" color="grayText.secondary">{t('setting.findYourShopID')}</Typography>}
        subTitleLinkText={t('setting.setUpPayments')}
        id="shopId"
      >
        <Divider sx={{ width: 'calc(100% + 40px)', marginLeft: '-20px', marginBottom: '20px' }} />
        <Typography variant="largeBold" color="grayText.primary" sx={{ marginBottom: '7px' }}>
          {t('setting.shopID')}
        </Typography>
        <Button
          sx={{
            margin: '5px 0 11px 0',
            textAlign: 'left',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            padding: '0',
          }}
          onClick={() => copyToClipboard(defaultShop.id, 'Shop ID')}
        >
          <Typography color="greenBtn.main" sx={{ fontSize: { xs: '16px', sm: '24px' }, fontWeight: { xs: '600', sm: '700' }, wordBreak: 'break-all' }}>{defaultShop.id}</Typography>
          <CopyIcon style={{ alignItems: 'center' }} height="20px" width="50px" opacity="0.5" />
        </Button>
        <Divider sx={{ width: 'calc(100% + 40px)', marginLeft: '-20px', marginBottom: '20px' }} />
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" width="75%" sx={{ flexFlow: 'column nowrap ' }}>
            <Typography variant="largeBold" color="grayText.primary" sx={{ marginBottom: '7px' }}>{t('setting.API')}</Typography>
            <Description
              explain={t('setting.requiredToReceiveUpdates')}
              help={t('setting.checkAPIDocumentation')}
            />
          </Box>
          <Button
            variant="contained"
            size="medium"
            color="greenBtn"
            onClick={() => showApiKeyPopup(true)}
            sx={{ display: { xs: 'none', lg: 'block' }, marginLeft: '10px' }}
            disabled={loading}
          >
            {
              loading
                ? <CircularProgress color="inherit" size={25} />
                : <Typography>{t('setting.createNewKey')}</Typography>
            }
          </Button>
        </Box>
        <Button
          sx={{
            margin: '5px 0 11px 0',
            textAlign: 'left',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            padding: '0',
          }}
          onClick={() => copyToClipboard(profile?.data[0].token, 'API Key')}
          id="apiKey"
        >
          <Typography color="greenBtn.main" sx={{ fontSize: { xs: '16px', sm: '24px' }, fontWeight: { xs: '600', sm: '700' }, wordBreak: 'break-all' }}>
            {profile?.data[0].token}
          </Typography>
        </Button>
        <Button
          variant="contained"
          size="medium"
          color="greenBtn"
          onClick={() => showApiKeyPopup(true)}
          sx={{ display: { xs: 'block', lg: 'none' } }}
          disabled={loading}
        >
          {
            loading
              ? <CircularProgress color="inherit" size={25} />
              : <Typography>{t('setting.createNewKey')}</Typography>
          }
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
    </Box>
  );
}
