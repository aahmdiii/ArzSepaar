import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { ToastContainer, toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { setDefault, setShops } from '../../../../redux/app.slice';
import 'react-toastify/dist/ReactToastify.min.css';
import { getShops, updateWithPassShop } from '../../../../apis';
import CompletedImg from '../../../../media/png/check-mark.png';
import InCompletedImg from '../../../../media/png/uncheck-mark.png';
import Button from '../../../../components/elements/Button';
import InputField from '../../../../components/elements/InputField';
import Modal from '../../../Panel/Modal';
import styles from './index.module.scss';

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
      } else notify('Error!', false);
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
          <div className={styles.title}>{changeName ? 'Edit shop' : 'Enter password'}</div>
          <div className={styles.caption}>New shop will be added to your account</div>
          {changeName && <InputField value={shopName} setValue={setShopName} style={{ marginBottom: 7 }} placeholder="Your shop name" />}
          <InputField value={shopPassword} setValue={setShopPassword} placeholder="Your current password" isPassword />
          <Button fill title={defaultShop ? 'Submit' : 'Create shop'} style={{ marginTop: 20 }} onClick={onStatusChange} />
        </div>
      </Modal>
      <ToastContainer hideProgressBar closeButton={false} />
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
