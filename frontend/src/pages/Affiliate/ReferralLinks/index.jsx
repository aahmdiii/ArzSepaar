import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, TextField } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { debounce } from 'lodash';
import styles from './index.module.scss';
import Modal from '../../Panel/Modal';
import { setREFERRALS } from '../../../apis';
import Loading from '../../../components/MuiLoading';
import CompletedImg from '../../../media/png/check-mark.png';
import CustomSelect from '../../../components/CustomSelect';
import { ReactComponent as CopyIcon } from '../../../media/svg/copyMini.svg';
import InCompletedImg from '../../../media/png/uncheck-mark.png';
import { shopsApi } from '../../../services/_shops';
import TableReferralLink from './TableReferralLink';

const fieldOrder = [
  'link',
  'name',
  'visited_count',
  'registrations_count',
  'earnings',
];

export default function ReferralLinks() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [pageType, setPageType] = useState('1');
  const [linkName, setLinkName] = useState('');
  const [showDetail, setShowDetail] = useState(false);
  const [detail, setDetail] = useState([]);
  const [indexed, setIndexed] = useState();
  const titles = {
    link: t('affiliate.link'),
    name: t('affiliate.name'),
    visited_count: t('affiliate.visitedCount'),
    registrations_count: t('affiliate.registrations'),
    earnings: t('affiliate.earning'),
  };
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
  const {
    mutate: getReferralLink,
    data: listReferralLink,
    isLoading: referralLinkLoading,
  } = shopsApi.useGetReferralLinks();
  function tableData() {
    getReferralLink();
  }

  // eslint-disable-next-line consistent-return
  const search = (nameKey, myArray) => {
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < myArray.length; i++) {
      if (myArray[i].id === nameKey) {
        return myArray[i];
      }
    }
  };

  const ReferralDetail = (row) => {
    setShowDetail(true);
    const filteredItems = search(row.id, detail);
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
            <span className={styles.detailTitle}>{titles[field]}</span>
            &nbsp;:&nbsp;
            {(titles[field] === 'link' || titles[field] === 'Link') ? (
              <>
                <button
                  type="button"
                  className={styles.detailValue}
                  onClick={() => (titles[field] === 'link' || titles[field] === 'Link') && copyToClipBoard(indexed[titles[field]])}
                >
                  {indexed[field]}
                </button>
                {(titles[field] === 'link' || titles[field] === 'Link') && <CopyIcon height="20px" width="50px" opacity="0.5" />}
              </>
            ) : (<span className={styles.detailValue}>{indexed[field]}</span>)}
            {/* <div className={styles.divider} /> */}
          </div>
        )) : <Loading />}
      </Modal>
    );
  }

  useEffect(() => {
    tableData();
  }, []);

  useEffect(() => {
    setDetail(listReferralLink?.data);
  }, [referralLinkLoading]);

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
        {referralLinkLoading ? <Loading /> : listReferralLink?.data && (
          <TableReferralLink
            listReferralLink={listReferralLink?.data}
            onActionField={ReferralDetail}
          />
        )}
        {isOpen
          && (
            <Modal
              minWidth="380"
              maxWidth="410"
              setModalOpen={setIsOpen}
              open={() => isOpen}
              handleClose={() => setIsOpen(false)}
              className={styles.Modal}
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
