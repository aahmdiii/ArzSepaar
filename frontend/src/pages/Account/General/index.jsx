import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  CircularProgress, Divider,
  Typography,
} from '@mui/material';
import { toast } from 'react-toastify';
import InputField from '../../../components/InputField';
import Modal from '../../../components/Modal';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';
import { shopsApi } from '../../../services/_shops';
import Profile from './Profile';
import { ContentPage } from '../../../components/Content';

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
    <ContentPage style={{ marginTop: '20px' }}>
      <Box display="flex" flexDirection="column" padding="20px">
        <Typography variant="xLarge" color="grayText.primary">{t('account.profile')}</Typography>
        <Typography variant="smallMedium" color="grayText.secondary" sx={{ marginTop: '7px', opacity: '0.6' }}>
          {t('account.changeYourPersonalInformation')}
        </Typography>
      </Box>
      <Divider />
      <Box padding="20px">
        <Box sx={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <Profile
            title={t('account.yourName')}
            text={t('account.visibleForYou')}
            ModalOpenHandler={() => ModalOpenHandler({ name: 'Name', item1: 'first_name', item2: 'last_name' })}
            data={`${profile?.data[0]?.first_name} ${profile?.data[0]?.last_name}`}
            id="nameButton"
            loading={profileLoading}
          />
        </Box>
      </Box>
      <Box padding="20px">
        <Box sx={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <Profile
            title={t('account.company')}
            text={t('account.visibleForYou')}
            ModalOpenHandler={() => ModalOpenHandler({ name: 'Company', item1: 'company', item2: '' })}
            data={profile?.data[0].company}
            id="companyButton"
            loading={profileLoading}
          />
        </Box>
      </Box>
      <Box padding="20px">
        <Profile
          title={t('account.email')}
          text={t('account.visibleForYou')}
          ModalOpenHandler={() => ModalOpenHandler({ name: 'Email', item1: 'email', item2: '' })}
          data={profile?.data[0].email}
          id="emailButton"
          loading={profileLoading}
        />
      </Box>
      <Box padding="20px">
        <Profile
          title={t('account.phoneNumber')}
          text={t('account.visibleForYou')}
          ModalOpenHandler={() => ModalOpenHandler({ name: 'Phone Number', item1: 'phone', item2: '' })}
          data={profile?.data[0].phone}
          id="phoneButton"
          loading={profileLoading}
        />
      </Box>
      {isModalOpen && (
        <Modal
          open={isModalOpen}
          setModalOpen={setModalOpen}
          handleClose={() => setModalOpen(false)}
        >
          <Box display="flex" flexDirection="column">
            <Box mb={selected.name === 'Email' ? '10px' : '0'}>
              <Typography variant="xLarge" color="grayText.primary">{selected.name}</Typography>
            </Box>
            <Box mb="20px">
              <Typography variant="smallMedium" color="grayText.secondary" sx={{ opacity: '0.6' }}>
                {selected.name === 'Email' ? `${t('account.verifyYourEmail')}` : ''}
              </Typography>
            </Box>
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
            <Box>
              <Button variant="contained" color="greenBtn" onClick={onEditHandler} disabled={updateWithPasswordLoading}>
                {
                  updateWithPasswordLoading
                    ? <CircularProgress color="inherit" size={25} />
                    : <Typography>{t('account.save')}</Typography>
                }
              </Button>
            </Box>
          </Box>
        </Modal>
      )}
    </ContentPage>
  );
}
