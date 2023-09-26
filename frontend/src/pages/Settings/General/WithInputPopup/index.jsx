import React, { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setDefault, setShops } from '../../../../redux/app.slice';
import InputField from '../../../../components/InputField';
import Modal from '../../../../components/Modal';
import { shopsApi } from '../../../../services/_shops';

export default function WithInputPopup({
  setIsOpen,
  shop,
  title,
  description,
  placeholder,
  notify,
  defaultInput,
  open,
}) {
  const dispatch = useDispatch();
  const [shopPassword, setShopPassword] = useState('');
  const [webhook, setWebhook] = useState(defaultInput);
  const [isLocked, setLock] = useState(false);
  const { mutate: gerShops } = shopsApi.useGetShops();
  const getAllShops = () => {
    gerShops({}, {
      onSuccess: (data) => {
        dispatch(setShops(data.data.results));
        const ShopDefault = data.data.results.find(({ id }) => id === shop?.id);
        dispatch(setDefault(ShopDefault));
      },
    });
  };

  const { t } = useTranslation();
  const {
    mutate: updateWithPasswordShops,
    isLoading: updateWithPasswordShopsLoading,
  } = shopsApi.useUpdatePasswordShop();
  const onStatusChange = () => {
    if (isLocked) return;
    setLock(true);
    const sendData = {
      id: shop.id,
      name: shop.name,
      active: shop.active,
      webhook_url: webhook,
      password: shopPassword,
    };
    updateWithPasswordShops(sendData, {
      onSuccess: () => {
        getAllShops();
        notify('Callback URL changed successfully');
        setIsOpen(false);
        setLock(false);
      },
      onError: (error) => {
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            const errors = `${key.charAt(0).toUpperCase() + key.slice(1)}_${error.response.data[key][0]}`;
            notify(`${t(`message.${errors}`)}`, false);
          });
        }
        setLock(false);
      },
    });
  };

  return (
    <Modal
      setModalOpen={setIsOpen}
      open={open}
      handleClose={() => setIsOpen(false)}
    >
      <Box display="flex" flexDirection="column">
        <Typography variant="xLarge" color="grayText.primary" mb="10px" textAlign="left">{title}</Typography>
        <Typography variant="smallMedium" color="grayText.secondary" mb="20px" textAlign="left" sx={{ opacity: '0.6' }}>{description}</Typography>
        <InputField
          value={webhook}
          setValue={setWebhook}
          style={{ marginBottom: 7 }}
          placeholder={placeholder}
        />
        <InputField value={shopPassword} setValue={setShopPassword} placeholder={t('global.currentPassword')} isPassword />
        <Box>
          <Button variant="contained" color="greenBtn" onClick={onStatusChange} disabled={updateWithPasswordShopsLoading}>
            {
              updateWithPasswordShopsLoading
                ? <CircularProgress color="inherit" size={25} />
                : (
                  <Typography>{t('account.submit')}</Typography>
                )
            }
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}
