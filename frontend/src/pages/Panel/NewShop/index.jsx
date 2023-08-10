import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { setShops } from '../../../redux/app.slice';
import 'react-toastify/dist/ReactToastify.min.css';
import { createWithPass, getShops } from '../../../apis';
import CompletedImg from '../../../media/png/check-mark.png';
import InCompletedImg from '../../../media/png/uncheck-mark.png';
import styles from './index.module.scss';
import InputField from '../../../components/InputField';
import Modal from '../Modal';

const notify = (title = 'New shop added', status = true) => toast(title, {
  icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
});

export default function NewShop({ setIsOpen, open }) {
  const dispatch = useDispatch();
  const [shopNameValue, setShopNameValue] = useState('');
  const [shopPassword, setShopPassword] = useState('');
  const [isLocked, setLock] = useState(false);

  const { t } = useTranslation();

  const getAllShops = () => {
    getShops().then((res) => {
      if (res.status === 200) dispatch(setShops(res.data.results));
    });
  };

  const AddShopHandler = () => {
    if (isLocked) return;
    if (shopNameValue === '') {
      notify(`${t('massage.Shop name is empty')}`, false);
      return;
    }
    if (shopPassword === '') {
      notify(`${t('massage.Enter password')}`, false);
      return;
    }

    setLock(true);
    const sendData = {
      name: shopNameValue,
      password: shopPassword,
    };
    createWithPass(sendData).then((res) => {
      if (res?.status === 201) {
        notify();
        getAllShops();
      } else if (res.error) {
        notify(res.msg, false);
        setLock(false);
        return;
      } else notify(t('massage.Couldnt create a new shop'), false);
      setLock(false);
      setIsOpen(false);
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
          <Button variant="contained" color="greenBtn" onClick={AddShopHandler}>
            {t('account.createShop')}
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
