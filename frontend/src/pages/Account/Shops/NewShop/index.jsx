import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, CircularProgress, Typography } from '@mui/material';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { setShops } from '../../../../redux/app.slice';
import 'react-toastify/dist/ReactToastify.min.css';
import CompletedImg from '../../../../media/png/check-mark.png';
import styles from './index.module.scss';
import InputField from '../../../../components/InputField';
import Modal from '../../../../components/Modal';
import { shopsApi } from '../../../../services/_shops';
import UnCompletedImg from '../../../../media/png/uncheck-mark.png';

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

  const notify = (title = 'New invoice added', status = true) => {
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

  const AddShopHandler = () => {
    if (isLocked) return;
    const sendData = {
      name: shopNameValue,
      password: shopPassword,
    };
    createWithPassword(sendData, {
      onSuccess: () => {
        getShops({
          params: {
            limit: 1000,
          },
        }, {
          onSuccess: (response) => {
            notify(t('message.New shop added'));
            dispatch(setShops(response.data.results));
            setLock(false);
            setIsOpen(false);
          },
        });
      },
      onError: (error) => {
        console.log(error.response.data);
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            notify(`${key} ${error.response.data[key][0]}`, false);
          });
        }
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
