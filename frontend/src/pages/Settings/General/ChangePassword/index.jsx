import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { setDefault, setShops } from '../../../../redux/app.slice';
import 'react-toastify/dist/ReactToastify.min.css';
import { getShops, updateWithPassShop } from '../../../../apis';
import CompletedImg from '../../../../media/png/check-mark.png';
import InCompletedImg from '../../../../media/png/uncheck-mark.png';
import Button from '../../../../components/Button';
import InputField from '../../../../components/InputField';
import Modal from '../../../Panel/Modal';
import styles from './index.module.scss';
import Error from '../../../../components/Error';

const notify = (title = '', status = true) => toast(title, {
  icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
});

export default function ChangePassword({
  setIsOpen, shop, changeName, defaultShop, open,
}) {
  const dispatch = useDispatch();
  const [shopPassword, setShopPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [isLocked, setLock] = useState(false);
  const { t } = useTranslation();

  const getAllShops = () => {
    getShops().then((res) => {
      if (res.status === 200) {
        dispatch(setShops(res.data.results));
        const ShopDefault = res.data.results.find(({ id }) => id === defaultShop?.id);
        dispatch(setDefault(ShopDefault));
      }
    });
  };

  const onStatusChange = () => {
    if (isLocked) return;
    setLock(true);
    const sendData = {
      id: shop.id,
      name: shopName || shop.name,
      active: shopName ? shop.active : !shop.active,
      password: shopPassword,
    };

    updateWithPassShop(sendData).then((res) => {
      if (res?.status === 200) {
        getAllShops();
        notify('Status changed successfully');
      } else if (res.error) {
        notify(res.msg, false);
        setLock(false);
        return;
      } else notify(<Error errorData={res.data} />, false);
      setIsOpen(false);
      setLock(false);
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
          <Button fill title={defaultShop ? `${t('account.submit')}` : `${t('account.createShop')}`} style={{ marginTop: 20 }} onClick={onStatusChange} />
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
