import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Button, CircularProgress, Typography } from '@mui/material';
import { toast } from 'react-toastify';
import InputField from '../../../components/InputField';
import Modal from '../../Panel/Modal';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';
import styles from './index.module.scss';
import { shopsApi } from '../../../services/_shops';
import Profile from './Profile';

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

let selected = {};
let password = '';
export default function General() {
  const [isModalOpen, setModalOpen] = useState(false);
  const { defaultShop } = useSelector((state) => state.app);
  const [locked, setLock] = useState(false);
  const [value, setValue] = useState('');
  const [secValue, setSecValue] = useState('');

  const {
    mutate: getProfile,
    data: profile,
    isLoading: profileLoading,
  } = shopsApi.useGetProfile();
  const { t } = useTranslation();
  const ModalOpenHandler = (i) => {
    selected = i;
    setModalOpen(true);
  };

  const setPassword = (p) => {
    password = p;
  };

  const {
    mutate: updateWithPassword,
    isLoading: updateWithPasswordLoading,
  } = shopsApi.useUpdatePassword();

  const onEditHandler = () => {
    if (locked) return;

    const p = { ...profile };
    if (selected.name === 'Name' && value.length) p.first_name = value;
    if (selected.name === 'Name' && secValue.length) p.last_name = secValue;
    if (selected.name === 'Email' && value.length) p.email = value;
    if (selected.name === 'Company' && value.length) p.company = value;
    if (selected.name === 'Phone Number' && value.length) p.phone = value;
    p.password = password;
    setPassword('');
    setLock(true);
    updateWithPassword(p, {
      onSuccess: () => {
        getProfile();
        notify(`${selected.name} changed successfully`, true);
        setLock(false);
        setModalOpen(false);
        selected = '';
      },
      onError: (error) => {
        notify(error.response.data.detail, false);
        setLock(false);
      },
    });
  };

  useEffect(() => {
    getProfile();
  }, []);
  useEffect(() => {
    if (defaultShop) {
      getProfile();
    }
  }, [defaultShop]);

  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <span className={styles.mainTitle}>{t('account.profile')}</span>
        <span className={styles.text}>
          {t('account.changeYourPersonalInformation')}
        </span>
      </div>
      <div className={styles.separator} />
      <div className={styles.box}>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <Profile
            title={t('account.yourName')}
            text={t('account.visibleForYou')}
            ModalOpenHandler={() => ModalOpenHandler({ name: 'Name', item1: 'first_name', item2: 'last_name' })}
            data={`${profile?.data[0]?.first_name} ${profile?.data[0]?.last_name}`}
            id="nameButton"
            loading={profileLoading}
          />
        </div>
      </div>
      <div className={styles.box}>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <div className={styles.settingTitle}>
            <Profile
              title={t('account.company')}
              text={t('account.visibleForYou')}
              ModalOpenHandler={() => ModalOpenHandler({ name: 'Company', item1: 'company', item2: '' })}
              data={profile?.data[0].company}
              id="companyButton"
              loading={profileLoading}
            />
          </div>
        </div>
      </div>
      <div className={styles.box}>
        <Profile
          title={t('account.email')}
          text={t('account.visibleForYou')}
          ModalOpenHandler={() => ModalOpenHandler({ name: 'Email', item1: 'email', item2: '' })}
          data={profile?.data[0].email}
          id="emailButton"
          loading={profileLoading}
        />
      </div>
      <div className={styles.box}>
        <Profile
          title={t('account.phoneNumber')}
          text={t('account.visibleForYou')}
          ModalOpenHandler={() => ModalOpenHandler({ name: 'Phone Number', item1: 'phone', item2: '' })}
          data={profile?.data[0].phone}
          id="phoneButton"
          loading={profileLoading}
        />
      </div>
      {isModalOpen && (
        <Modal
          open={isModalOpen}
          setModalOpen={setModalOpen}
          handleClose={() => setModalOpen(false)}
        >
          <div>
            <div className={styles.modalTitle}>{selected.name}</div>
            <div className={styles.modalDescription}>
              {selected.name === 'Email' ? `${t('account.verifyYourEmail')}` : ''}
            </div>
            <InputField
              setValue={setValue}
              placeholder={selected?.item2 === 'last_name' ? `${t('account.firstName')}` : selected.name}
              style={{ marginBottom: 10 }}
              isPassword={selected?.name === 'New Password'}
            />
            {selected?.item2 === 'last_name' && (
            <InputField
              setValue={setSecValue}
              placeholder={t('account.lastName')}
              style={{ marginBottom: 10 }}
            />
            )}
            <InputField value="" setValue={setPassword} placeholder={t('global.currentPassword')} isPassword />
            <Button variant="contained" color="greenBtn" onClick={onEditHandler} disabled={updateWithPasswordLoading}>
              {
                updateWithPasswordLoading
                  ? <CircularProgress color="inherit" size={25} />
                  : <Typography>{t('account.save')}</Typography>
              }
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
