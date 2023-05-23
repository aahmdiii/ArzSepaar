import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import Button from '../../../../../components/elements/Button';
// import ContainerBox from '../../../../../components/elements/ContainerBox';
import InputField from '../../../../../components/elements/InputField';
import Modal from '../../../Modal';
import { generateToken, getProfile, updateWithPass } from '../../../../../apis';
import CompletedImg from '../../../../../media/png/check-mark.png';
import UnCompletedImg from '../../../../../media/png/uncheck-mark.png';
import AlertPopup from './AlertPopup';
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
  const [APIKeyPopup, showApiKeyPopup] = useState(false);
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
  const recreateHandler = () => {
    showApiKeyPopup(false);
    generateToken().then((res) => {
      if (res.token) {
        getProfileInfo();
        notify('New API Key Created!');
      }
    });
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

  // const changePassPage = () => {
  //   window.location.href = 'https://zion.ae/password_change/';
  // };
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
        <button
          className={styles.settingAction}
          onClick={() => ModalOpenHandler({ name: 'Name', item1: 'first_name', item2: 'last_name' })}
          type="button"
        >
          Edit
        </button>
      </div>
      <div className={styles.box}>
        <div className={styles.title}>
          Company
        </div>
        <div className={styles.text}>This only visible for you</div>
        {/* <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}> */}
        {/*  <div className={styles.settingTitle}>
        {`${profile?.first_name} ${profile?.last_name}`}</div> */}
        {/* </div> */}
        <button
          className={styles.settingAction}
          // onClick={() => ModalOpenHandler
          // ({ name: 'Name', item1: 'first_name', item2: 'last_name' })}
          type="button"
        >
          Edit
        </button>
      </div>
      <div className={styles.box}>
        <div className={styles.title}>
          Email
        </div>
        <div className={styles.text}>This only visible for you</div>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <div className={styles.settingTitle}>{`${profile?.email}`}</div>
        </div>
        <button
          className={styles.settingAction}
          onClick={() => ModalOpenHandler({ name: 'Email', item1: 'email', item2: '' })}
          type="button"
        >
          Edit
        </button>
      </div>
      <div className={styles.box}>
        <div className={styles.title}>
          Phone number
        </div>
        <div className={styles.text}>This only visible for you</div>
        <div style={{ flexWrap: 'wrap', wordWrap: 'break-word' }}>
          <div className={styles.settingTitle}>{`${profile?.phone}`}</div>
        </div>
        <button
          className={styles.settingAction}
          onClick={() => ModalOpenHandler({ name: 'Phone Number', item1: 'phone', item2: '' })}
          type="button"
        >
          Edit
        </button>
      </div>
      {/* <ContainerBox */}
      {/*  title="Password" */}
      {/*  subTitle="We recommend to change your password
      at least once in a few months for security reasons" */}
      {/*  id="password" */}
      {/* > */}
      {/*  <Button title="Change password" onClick={changePassPage} /> */}
      {/* </ContainerBox> */}
      {APIKeyPopup && (
        <AlertPopup
          setIsOpen={showApiKeyPopup}
          title="Recreate API Key"
          description="Are you sure you want to permanently delete this api key and recreate a new one?"
          confirm={recreateHandler}
          cancel
        />
      )}
      {isModalOpen && (
        <Modal setIsOpen={setModalOpen}>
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
              <InputField value={profile[selected.item2]} setValue={setSecValue} placeholder="Last name" style={{ marginBottom: 10 }} />
            )}
            <InputField value="" setValue={setPassword} placeholder="Your current password" isPassword />
            <Button fill title="Save" style={{ marginTop: 20 }} onClick={onEditHandler} />
          </div>
        </Modal>
      )}
      <ToastContainer hideProgressBar closeButton={false} />
    </div>
  );
}
