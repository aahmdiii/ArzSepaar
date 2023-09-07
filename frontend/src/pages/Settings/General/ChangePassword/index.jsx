import React, { useState } from 'react';
import {
  Button, CircularProgress, Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { setDefault, setShops } from '../../../../redux/app.slice';
import 'react-toastify/dist/ReactToastify.min.css';
import CompletedImg from '../../../../media/png/check-mark.png';
import InputField from '../../../../components/InputField';
import Modal from '../../../Panel/Modal';
import styles from './index.module.scss';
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
        notify(error.response.data.detail, false);
        setLock(false);
      },
    });
  };

  return (
    <div>
      <Modal
        setModalOpen={setIsOpen}
        open={open}
        handleClose={() => setIsOpen(false)}
      >
        <div>
          <div className={styles.title}>{changeName ? `${t('account.editShop')}` : `${t('account.enterPassword')}`}</div>
          <div className={styles.caption}>{t('global.NewShopWillBeAdded')}</div>
          {changeName && <InputField value={shopName} setValue={setShopName} style={{ marginBottom: 7 }} placeholder={t('account.yourShopName')} />}
          <InputField value={shopPassword} setValue={setShopPassword} placeholder={t('global.currentPassword')} isPassword />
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
        </div>
      </Modal>
    </div>
  );
}

ChangePassword.propTypes = {
  setIsOpen: PropTypes.func.isRequired,
  shop: PropTypes.oneOfType([PropTypes.any]).isRequired,
  changeName: PropTypes.oneOfType([PropTypes.any]).isRequired,
  defaultShop: PropTypes.oneOfType([PropTypes.any]).isRequired,
  open: PropTypes.func.isRequired,
};
