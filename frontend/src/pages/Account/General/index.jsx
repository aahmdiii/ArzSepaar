import React, { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { ToastContainer, toast } from 'react-toastify';
import InputField from '../../../components/InputField';
import Modal from '../../Panel/Modal';
import { updateWithPass } from '../../../apis';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';
import styles from './index.module.scss';
import { shopsApi } from '../../../services/_shops';
import Profile from './Profile';
import Error from '../../../components/Error';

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

  const { mutate: getProfile, data: profile } = shopsApi.useGetProfile();

  const ModalOpenHandler = (i) => {
    selected = i;
    setModalOpen(true);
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
        notify(`${selected.name} changed successfully`);
      } else if (res.error) {
        notify(res.msg, false);
        setLock(false);
        return;
      } else notify(<Error errorData={res.data} />, false);
      setLock(false);
      setModalOpen(false);
      selected = '';
    });
  };

  useEffect(() => {
    getProfile();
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
          <Profile
            title="Email"
            text="This only visible for you"
            ModalOpenHandler={() => ModalOpenHandler({ name: 'Name', item1: 'first_name', item2: 'last_name' })}
            data={profile?.data[0]?.last_name ?? `${profile?.data[0]?.first_name}` ?? ''}
            id="emailButton"
          />
        </div>
      </div>
      <div className={styles.box}>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <div className={styles.settingTitle}>
            <Profile
              title="Company"
              text="This only visible for you"
              ModalOpenHandler={() => ModalOpenHandler({ name: 'Company', item1: 'company', item2: '' })}
              data={profile?.data[0].company}
              id="emailButton"
            />
          </div>
        </div>
      </div>
      <div className={styles.box}>
        <Profile
          title="Email"
          text="This only visible for you"
          ModalOpenHandler={() => ModalOpenHandler({ name: 'Email', item1: 'email', item2: '' })}
          data={profile?.data[0].email}
          id="emailButton"
        />
      </div>
      <div className={styles.box}>
        <Profile
          title="Phone number"
          text="This only visible for you"
          ModalOpenHandler={() => ModalOpenHandler({ name: 'Phone Number', item1: 'phone', item2: '' })}
          data={profile?.data[0].phone}
          id="phoneButton"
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
      <ToastContainer className={styles.toastContainer} hideProgressBar closeButton={false} />
    </div>
  );
}
