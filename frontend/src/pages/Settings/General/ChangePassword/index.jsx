import React, { useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { setDefault, setShops } from '../../../../redux/app.slice';
import 'react-toastify/dist/ReactToastify.min.css';
import CompletedImg from '../../../../media/png/check-mark.png';
import InputField from '../../../../components/InputField';
import Modal from '../../../../components/Modal';
import { shopsApi } from '../../../../services/_shops';
import UnCompletedImg from '../../../../media/png/uncheck-mark.png';

const notify = (title, status = true) => {
  if (status) {
    toast.success(title, {
      icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
    });
  } else {
    toast.error(title, {
      icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
    });
  }
};

export default function ChangePassword({
  setIsOpen, shop, changeName, defaultShop, open,
}) {
  const dispatch = useDispatch();
  const [shopPassword, setShopPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [isLocked, setLock] = useState(false);
  const { t } = useTranslation();
  const { mutate: getShops } = shopsApi.useGetShops();
  const {
    mutate: useUpdatePasswordShopWithId,
    isLoading: updateLoading,
  } = shopsApi.useUpdatePasswordShopWithId(shop.id);
  const onStatusChange = () => {
    if (isLocked) return;
    setLock(true);
    const sendData = {
      id: shop.id,
      name: shopName || shop.name,
      active: shopName ? shop.active : !shop.active,
      password: shopPassword,
    };
    useUpdatePasswordShopWithId(sendData, {
      onSuccess: () => {
        getShops({}, {
          onSuccess: (response) => {
            dispatch(setShops(response.data.results));
            const ShopDefault = response.data.results.find(({ id }) => id === defaultShop?.id);
            dispatch(setDefault(ShopDefault));
            setIsOpen(false);
            setLock(false);
          },
        });
        notify('Status changed successfully', true);
      },
      onError: (error) => {
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            notify(`${key}: ${error.response.data[key][0]}`, false);
          });
        }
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
        <Typography variant="xLarge" textAlign="left" color="grayText.primary" mb="10px" letterSpacing="0">{changeName ? `${t('account.editShop')}` : `${t('account.enterPassword')}`}</Typography>
        <Typography variant="smallMedium" color="grayText.secondary" mb="20px" textAlign="left" sx={{ opacity: '0.6' }}>{t('global.NewShopWillBeAdded')}</Typography>
        {changeName && <InputField value={shopName} setValue={setShopName} style={{ marginBottom: 7 }} placeholder={t('account.yourShopName')} />}
        <InputField value={shopPassword} setValue={setShopPassword} placeholder={t('global.currentPassword')} isPassword />
        <Box>
          <Button variant="contained" color="greenBtn" onClick={onStatusChange} disabled={updateLoading}>
            {
              updateLoading
                ? <CircularProgress color="inherit" size={25} />
                : (
                  <Typography>
                    {defaultShop ? `${t('account.submit')}` : `${t('account.createShop')}`}
                  </Typography>
                )
            }
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}

ChangePassword.propTypes = {
  setIsOpen: PropTypes.func.isRequired,
  shop: PropTypes.oneOfType([PropTypes.any]).isRequired,
  changeName: PropTypes.oneOfType([PropTypes.any]).isRequired,
  defaultShop: PropTypes.oneOfType([PropTypes.any]).isRequired,
  open: PropTypes.func.isRequired,
};
