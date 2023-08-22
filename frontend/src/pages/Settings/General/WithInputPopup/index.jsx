import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { setDefault, setShops } from '../../../../redux/app.slice';
import Button from '../../../../components/Button';
import InputField from '../../../../components/InputField';
import Modal from '../../../Panel/Modal';
import styles from './index.module.scss';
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
  const { mutate: updateWithPasswordShops } = shopsApi.useUpdatePasswordShop();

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
    <div>
      <Modal
        setModalOpen={setIsOpen}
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
  notify: PropTypes.oneOfType([PropTypes.any]).isRequired,
  defaultInput: PropTypes.oneOfType([PropTypes.any]).isRequired,
  open: PropTypes.func.isRequired,
};
