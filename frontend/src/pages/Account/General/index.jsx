import React, { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { ToastContainer, toast } from 'react-toastify';
import InputField from '../../../components/InputField';
import Modal from '../../Panel/Modal';
import { getProfile, updateWithPass } from '../../../apis';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';
import styles from './index.module.scss';

const notify = (title = 'New shop added', status = true) => toast(title, {
  icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
});

let selected = {};
let password = '';
export default function General() {
  const [isModalOpen, setModalOpen] = useState(false);
  const [locked, setLock] = useState(false);
  const [value, setValue] = useState('');
  const [secValue, setSecValue] = useState('');
  const [profile, setProfile] = useState({
    first_name: '', last_name: '', email: '', phone: '', password: '',
  });
  const ModalOpenHandler = (i) => {
    selected = i;
    setModalOpen(true);
  };

  const getProfileInfo = () => {
    getProfile().then((res) => setProfile(res[0]));
  };

  const setPassword = (p) => {
    password = p;
  };

  const onEditHandler = () => {
    if (locked) return;

    const t = { ...profile };
    if (value.length) t[selected.item1] = value;
    if (selected.name === 'Name' && secValue.length) t[selected.item2] = secValue;
    t.password = password;
    setPassword('');
    setLock(true);
    updateWithPass(t).then((res) => {
      if (res?.status === 200) {
        setProfile(t);
        notify(`${selected.name} changed successfully`);
        getProfileInfo();
      } else if (res.error) {
        notify(res.msg, false);
        setLock(false);
        return;
      } else notify('Error!', false);
      setLock(false);
      setModalOpen(false);
      selected = '';
    });
  };

  useEffect(() => {
    getProfileInfo();
  }, []);
  return (
    <div className={styles.container}>
      <div className={styles.top}>
        <span className={styles.mainTitle}>Profile</span>
        <span className={styles.text}>
          Here you can change your personal information, it won&apos;t be shown to anyone
        </span>
      </div>
      <div className={styles.separator} />
      <div className={styles.box}>
        <div className={styles.title}>
          Your Name
        </div>
        <div className={styles.text}>This only visible for you</div>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <div className={styles.settingTitle}>{`${profile?.first_name} ${profile?.last_name}`}</div>
        </div>
        <Button
          variant="text"
          size="small"
          onClick={() => ModalOpenHandler({ name: 'Name', item1: 'first_name', item2: 'last_name' })}
          id="nameButton"
        >
          Edit
        </Button>
      </div>
      <div className={styles.box}>
        <div className={styles.title}>
          Company
        </div>
        <div className={styles.text}>This only visible for you</div>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <div className={styles.settingTitle}>
            {`${profile?.company}`}
          </div>
        </div>
        <Button
          variant="text"
          size="small"
          onClick={() => ModalOpenHandler({ name: 'Company', item1: 'company', item2: '' })}
          id="companyButton"
        >
          Edit
        </Button>
      </div>
      <div className={styles.box}>
        <div className={styles.title}>
          Email
        </div>
        <div className={styles.text}>This only visible for you</div>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <div className={styles.settingTitle}>{`${profile?.email}`}</div>
        </div>
        <Button
          variant="text"
          size="small"
          onClick={() => ModalOpenHandler({ name: 'Email', item1: 'email', item2: '' })}
          id="emailButton"
        >
          Edit
        </Button>
      </div>
      <div className={styles.box}>
        <div className={styles.title}>
          Phone number
        </div>
        <div className={styles.text}>This only visible for you</div>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <div className={styles.settingTitle}>{`${profile?.phone}`}</div>
        </div>
        <Button
          variant="text"
          size="small"
          onClick={() => ModalOpenHandler({ name: 'Phone Number', item1: 'phone', item2: '' })}
          id="phoneButton"
        >
          Edit
        </Button>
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
              {selected.name === 'Email' ? 'You will have to verify your email again if you decide to change it' : ''}
            </div>
            <InputField
              value={profile[selected.item1]}
              setValue={setValue}
              placeholder={selected?.item2 === 'last_name' ? 'First name' : selected.name}
              style={{ marginBottom: 10 }}
              isPassword={selected?.name === 'New Password'}
            />
            {selected?.item2 === 'last_name' && (
            <InputField
              value={profile[selected.item2]}
              setValue={setSecValue}
              placeholder="Last name"
              style={{ marginBottom: 10 }}
            />
            )}
            <InputField value="" setValue={setPassword} placeholder="Your current password" isPassword />
            <Button variant="contained" color="greenBtn" onClick={onEditHandler}>
              Save
            </Button>
          </div>
        </Modal>
      )}
      <ToastContainer hideProgressBar closeButton={false} />
    </div>
  );
}
