import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, TextField } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { useSelector } from 'react-redux';
import { debounce } from 'lodash';
import styles from './index.module.scss';
import Modal from '../../Panel/Modal';
import CustomizedTable from '../../../components/CustomizedTable';
import { getREFERRALS, setREFERRALS } from '../../../apis';
import Loading from '../../../components/MuiLoading';
import CompletedImg from '../../../media/png/check-mark.png';
import CustomSelect from '../../../components/CustomSelect';
import { ReactComponent as CopyIcon } from '../../../media/svg/copyMini.svg';
import InCompletedImg from '../../../media/png/uncheck-mark.png';

const fieldOrder = [
  'Link',
  'Name',
  'Number of visits',
  'Registrations',
];

export default function ReferralLinks() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [pageType, setPageType] = useState('1');
  const [loading, setLoading] = useState(false);
  const [refData, setRefData] = useState();
  const [linkName, setLinkName] = useState('');
  const [refMobile, setRefMobile] = useState(['']);
  const [showDetail, setShowDetail] = useState(false);
  const [detail, setDetail] = useState([]);
  const [indexed, setIndexed] = useState([]);
  const { defaultShop } = useSelector((state) => state.app);

  const notify = (title = '', status = true) => toast.success(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const copyToClipBoard = useCallback(
    debounce(
      (text) => {
        navigator.clipboard.writeText(text);
        notify(`${t('massage.link copied to clipboard')}`);
      },
      10000,
      { leading: true, trailing: false, maxWait: 10000 },
    ),
    [],
  );

  // eslint-disable-next-line react/no-unstable-nested-components
  function DetailRenderer() {
    return (
      <Modal
        className={styles.detailWrapper}
        minWidth="650"
        maxWidth="850"
        handleClose={() => setShowDetail(false)}
        open={() => showDetail}
        setModalOpen={setShowDetail}
      >
        <h1 className={styles.detailHeader}>{t('affiliate.registrationPage')}</h1>
        {indexed ? fieldOrder.map((field) => (
          <div className={styles.row}>
            <span className={styles.detailTitle}>{field}</span>
            &nbsp;:&nbsp;
            {(field === 'link' || field === 'Link') ? (
              <>
                <button
                  type="button"
                  className={styles.detailValue}
                  onClick={() => (field === 'link' || field === 'Link') && copyToClipBoard(indexed[field])}
                >
                  {indexed[field]}
                </button>
                {(field === 'link' || field === 'Link') && <CopyIcon height="20px" width="50px" opacity="0.5" />}
              </>
            ) : (<span className={styles.detailValue}>{indexed[field]}</span>)}
            {/* <div className={styles.divider} /> */}
          </div>
        )) : <Loading />}
      </Modal>
    );
  }

  function tableData() {
    getREFERRALS(defaultShop.id).then((res) => {
      setLoading(true);
      if (res.status === 200) {
        const detailedData = [];
        const mainList = [];
        const mobList = [];
        res.data.map((item) => {
          detailedData.push({
            Page: item.standard_page,
            Link: `${window.location.origin}${item.link}`,
            Name: item.name,
            'Number of visits': item.visited_count,
            Registrations: item.registrations_count,
          });
          return null;
        });
        res.data.map((item) => {
          mainList.push({
            name: item.name,
            page: item.standard_page,
            link: `${window.location.origin}${item.link}`,
          });
          return null;
        });
        res.data.map((item) => {
          mobList.push({
            name: item.name,
            page: [item.page === 1 ? 'Website' : 'Register'],
          });
          return null;
        });
        setDetail(detailedData);
        setRefData(mainList);
        setRefMobile(mobList);
      }
    }).finally(() => setLoading(false));
  }

  // eslint-disable-next-line consistent-return
  const search = (nameKey, myArray) => {
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < myArray.length; i++) {
      if (myArray[i].Name === nameKey) {
        return myArray[i];
      }
    }
  };

  const ReferralDetail = (row) => {
    setShowDetail(true);
    const filteredItems = search(row.name, detail);
    setIndexed(filteredItems);
  };

  const InvoiceNotify = (title = 'New invoice added', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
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
    tableData();
  }, []);

  return (
    <>
      <div className={styles.container}>
        <div className={styles.wrapper}>
          <div className={styles.detail}>
            <div className={styles.heading}>{t('affiliate.referralLinks')}</div>
            <div className={styles.caption}>
              {t('affiliate.defaultReferralLinkTxt')}
              {/* eslint-disable-next-line react/no-unescaped-entities */}
              {t('affiliate.createOwnLink')}
              {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
              <a href="#">
                {t('affiliate.howReferralLink')}
              </a>
            </div>
          </div>
          <Button
            variant="contained"
            color="greenBtn"
            size="large"
            onClick={() => setIsOpen(!isOpen)}
          >
            {t('global.create')}
          </Button>
        </div>
        <div className={styles.divider} />
        {loading ? <Loading /> : refData?.length > 0 && (
          <CustomizedTable
            itemsPerPage={8}
            rows={refData}
            rowsForMobile={refMobile}
            onAction={ReferralDetail}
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
                <strong className={styles.heading}>{t('affiliate.newReferralLink')}</strong>
                <span className={styles.caption}>
                  {t('affiliate.customLinks')}
                </span>
              </div>
              <CustomSelect
                onChange={(value) => setPageType(value)}
                value={pageType}
                options={[
                  { label: [t('affiliate.Website')], value: 1 },
                  { label: [t('affiliate.registrationPage')], value: 2 }]}
              />
              <div className={styles.linkName}>
                <TextField
                  label={t('affiliate.linkName')}
                  variant="filled"
                  value={linkName}
                  onChange={(event) => setLinkName(event.target.value)}
                />
              </div>
              <button
                className={styles.submit}
                type="button"
                onClick={setData}
              >
                {t('affiliate.createLink')}
              </button>
            </Modal>
          )}
      </div>
      <ToastContainer hideProgressBar closeButton={false} />
      {showDetail && (<DetailRenderer />)}
    </>
  );
}
