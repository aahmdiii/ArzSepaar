import React, { useEffect, useState } from 'react';
import { Box, Button, TextField } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import styles from './index.module.scss';
import Modal from '../../Panel/Modal';
import CustomizedTable from '../../../components/CustomizedTable';
import { getREFERRALS, setREFERRALS } from '../../../apis';
import Loading from '../../../components/MuiLoading';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';
import CustomSelect from '../../../components/CustomSelect';

export default function ReferralLinks() {
  const [isOpen, setIsOpen] = useState(false);
  const [pageType, setPageType] = useState('1');
  const [loading, setLoading] = useState(false);
  const [refData, setRefData] = useState();
  const [linkName, setLinkName] = useState();
  const [refMobile, setRefMobile] = useState(['']);

  function tableData(id, limit, offset) {
    getREFERRALS(id, limit, offset).then((res) => {
      setLoading(true);
      setRefData(res.data.results.map((item) => ({
        id: item.id,
        name: item.name,
        page: item.standard_page,
        link: `${window.location.origin}${item.link}`,
        earnings: item.earnings,
        // 'Created at': item.created_at.split(':')[0]
        //   .split('T')[0]
        //   .replaceAll('-', '/'),
      })));
      setRefMobile(res.data.results.map((item) => ({
        name: item.name,
        page: [item.page === 1 ? 'Website' : 'Register'],
      })));
      setLoading(false);
    }).finally(() => setLoading(false));
  }

  const InvoiceNotify = (title = 'New invoice added', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
  });

  function setData() {
    setREFERRALS({
      name: linkName,
      page: pageType,
    }).then((res) => {
      if (res.status === 200 || res.status === 201) {
        setIsOpen(false);
        tableData();
        InvoiceNotify('New invoice link was successfully created.');
      } else {
        InvoiceNotify('This field is required.', false);
      }
    });
  }

  useEffect(() => {
    tableData('', 8, 0);
  }, []);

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
        <Button
          variant="contained"
          color="greenBtn"
          size="large"
          onClick={() => setIsOpen(!isOpen)}
        >
          Create
        </Button>
      </div>
      <div className={styles.divider} />
      {loading ? <Loading /> : refData?.length > 0 && (
      <CustomizedTable
        itemsPerPage={8}
        rows={refData}
        rowsForMobile={refMobile}
      />
      )}
      {isOpen
          && (
            <Modal
              className={styles.Modal}
              minWidth="380"
              maxWidth="410"
              setModalOpen={setIsOpen}
              open={() => isOpen}
              handleClose={() => setIsOpen(false)}
            >
              <div className={styles.detail}>
                <strong className={styles.heading}>New referral link</strong>
                <span className={styles.caption}>
                  Custom links will help you to drive users to a certain pages
                  (ex., Prices, Contacts etc).
                </span>
              </div>
              <CustomSelect
                onChange={(value) => setPageType(value)}
                value={pageType}
                options={[
                  { label: 'Website', value: 1 },
                  { label: 'Registration Page', value: 2 }]}
              />
              <div className={styles.linkName}>
                <TextField
                  label="Link name"
                  variant="filled"
                  value={linkName}
                  onChange={(event) => setLinkName(event.target.value)}
                />
              </div>
              <Box display="flex" gap={1}>
                <Button
                  variant="contained"
                  color="greenBtn"
                  onClick={() => setData}
                >
                  Create Link
                </Button>
                <Button
                  variant="text"
                  color="error"
                  onClick={() => setIsOpen(false)}
                >
                  Cancel
                </Button>
              </Box>
            </Modal>
          )}
      <ToastContainer hideProgressBar closeButton={false} />
    </div>
  );
}
