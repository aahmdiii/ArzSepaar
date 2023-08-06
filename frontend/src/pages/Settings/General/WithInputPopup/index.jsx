import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { setDefault, setShops } from '../../../../redux/app.slice';
import { getShops, updateWithPassShop } from '../../../../apis';
import Button from '../../../../components/Button';
import InputField from '../../../../components/InputField';
import Modal from '../../../Panel/Modal';
import styles from './index.module.scss';
import Error from '../../../../components/Error';

export default function WithInputPopup({
  setIsOpen,
  shop,
  title,
  description,
  placeholder,
  minWidth,
  notify,
  defaultInput,
  open,
}) {
  const dispatch = useDispatch();
  const [shopPassword, setShopPassword] = useState('');
  const [webhook, setWebhook] = useState(defaultInput);
  const [isLocked, setLock] = useState(false);

  const getAllShops = () => {
    getShops().then((res) => {
      if (res.status === 200) {
        dispatch(setShops(res.data.results));
        const ShopDefault = res.data.results.find(({ id }) => id === shop?.id);
        dispatch(setDefault(ShopDefault));
      }
    });
  };

  const { t } = useTranslation();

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

    updateWithPassShop(sendData).then((res) => {
      if (res.status === 200) {
        getAllShops();
        notify('Callback URL changed successfully');
      } else if (res.error) {
        notify(Object.values(res.msg)[0][0], false);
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
        minWidth={minWidth}
        open={open}
        handleClose={() => setIsOpen(false)}
      >
        <div>
          <div className={styles.title}>{title}</div>
          <div className={styles.description}>{description}</div>
          <InputField
            value={webhook}
            setValue={setWebhook}
            style={{ marginBottom: 7 }}
            placeholder={placeholder}
          />
          <InputField value={shopPassword} setValue={setShopPassword} placeholder={t('global.currentPassword')} isPassword />
          <Button fill title="Submit" style={{ marginTop: 20 }} onClick={onStatusChange} />
        </div>
      </Modal>
    </div>
  );
}

WithInputPopup.propTypes = {
  setIsOpen: PropTypes.func.isRequired,
  shop: PropTypes.oneOfType([PropTypes.any]).isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  placeholder: PropTypes.string.isRequired,
  minWidth: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  notify: PropTypes.oneOfType([PropTypes.any]).isRequired,
  defaultInput: PropTypes.oneOfType([PropTypes.any]).isRequired,
  open: PropTypes.func.isRequired,
};
