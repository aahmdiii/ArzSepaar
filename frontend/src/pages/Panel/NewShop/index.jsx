import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, CircularProgress, Typography } from '@mui/material';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { setShops } from '../../../redux/app.slice';
import 'react-toastify/dist/ReactToastify.min.css';
import CompletedImg from '../../../media/png/check-mark.png';
import InCompletedImg from '../../../media/png/uncheck-mark.png';
import styles from './index.module.scss';
import InputField from '../../../components/InputField';
import Modal from '../Modal';
import { shopsApi } from '../../../services/_shops';

const notify = (title = 'New shop added', status = true) => toast(title, {
  icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
});

export default function NewShop({ setIsOpen, open }) {
  const dispatch = useDispatch();
  const [shopNameValue, setShopNameValue] = useState('');
  const [shopPassword, setShopPassword] = useState('');
  const [isLocked, setLock] = useState(false);

  const { t } = useTranslation();
  const { mutate: getShops } = shopsApi.useGetShops();
  const {
    mutate: createWithPassword,
    isLoading: createWithPasswordLoading,
  } = shopsApi.useCreateWithPassword();

  const AddShopHandler = () => {
    if (isLocked) return;
    if (shopNameValue === '') {
      notify(`${t('message.Shop name is empty')}`, false);
      return;
    }
    if (shopPassword === '') {
      notify(`${t('message.Enter password')}`, false);
      return;
    }

    setLock(true);
    const sendData = {
      name: shopNameValue,
      password: shopPassword,
    };
    createWithPassword(sendData, {
      onSuccess: () => {
        notify(t('message.New shop added'));
        getShops({}, {
          onSuccess: (response) => {
            dispatch(setShops(response.data.results));
            setLock(false);
            setIsOpen(false);
          },
        });
      },
      onError: () => {
        notify('Can\'t add new shop. Try again!', false);
        setLock(false);
      },
    });
  };

  return (
    <div>
      <Modal open={open} setModalOpen={setIsOpen} handleClose={() => setIsOpen(false)}>
        <div>
          <div className={styles.title}>{t('global.addNewShop')}</div>
          <div className={styles.caption}>{t('global.NewShopWillBeAdded')}</div>
          <InputField value={shopNameValue} setValue={setShopNameValue} placeholder={t('global.shopName')} style={{ marginBottom: 10 }} />
          <InputField value={shopPassword} setValue={setShopPassword} placeholder={t('global.currentPassword')} isPassword />
          <Button variant="contained" color="greenBtn" onClick={AddShopHandler} disabled={createWithPasswordLoading}>
            {
              createWithPasswordLoading
                ? <CircularProgress color="inherit" size={25} />
                : <Typography>{t('account.createShop')}</Typography>
            }
          </Button>
        </div>
      </Modal>
    </div>
  );
}

NewShop.propTypes = {
  setIsOpen: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired,
};
