import React, { useState } from 'react';
import styles from './index.module.scss';
import Modal from '../../Panel/Modal';
import DropDownList from '../../../components/elements/DropDownList';
import Table from '../../../components/elements/CustomizedTable';
import Button from '../../../components/elements/Button';

export default function ReferralLinks() {
  const [isOpen, setIsOpen] = useState(false);
  const [, setTitle] = useState('Choose a link ...');
  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.detail}>
          <div className={styles.heading}>Referral links</div>
          <div className={styles.caption}>
            In this section you will find your default referral link
            {/* eslint-disable-next-line react/no-unescaped-entities */}
            or you can create your own link in case you won't to
            drive users to a certain page from our list.
            {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
            <a href="#">
              How to use referral links.
            </a>
          </div>
        </div>
        <div className={styles.createLink}>
          <Button
            title="Create"
            style={{ backgroundColor: '#65b567', color: '#fff' }}
            onClick={() => setIsOpen(!isOpen)}
          />
        </div>
      </div>
      <div className={styles.divider} />
      <Table
        itemsPerPage={8}
        // onAction={}
        rows={[
          {
            Name: 'Website',
            Page: 'Zion Website',
            Link: 'https://zion.ae/ref/example',
            Earnings: '260 $',
            Details: '',
          },
        ]}
        rowsForMobile={['', '', '']}
      />
      {isOpen
        && (
          <Modal
            className={styles.Modal}
            setModalOpen={setIsOpen}
            open={isOpen}
            handleClose={() => setIsOpen(false)}
          >
            <div className={styles.detail}>
              <strong className={styles.heading}>New referral link</strong>
              <span className={styles.caption}>
                Custom links will help you to drive users to a certain pages
                (ex., Prices, Contacts etc).
              </span>
            </div>
            <DropDownList
              className={styles.dropDown}
              list={[
                { title: 'Website', name: '' },
                { title: 'Registration page', name: '' },
                { title: 'Registration page', name: '' },
                { title: 'Registration page', name: '' },
              ]}
              title="Website"
              setTitle={setTitle}
            />
            <div className={styles.linkName}>
              <span>
                Link Name
              </span>
              <input type="text" />
            </div>
            <span className={styles.caption}>
              Add a slag at the end of this address. That will be you referral link for this page.
            </span>
            <div className={styles.url}>
              <span>
                Referral Link
              </span>
              <div className={styles.linkSection}>
                https://zion.ae/donate/
                <input type="text" />
              </div>
            </div>
            <button className={styles.submit} type="button">
              Create Link
            </button>
          </Modal>
        )}
    </div>
  );
}
