import React, { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  Button,
  TextField,
  Box,
  Typography,
  InputAdornment,
  FilledInput,
  InputLabel,
  FormControl,
  Stack, CircularProgress, Divider,
} from '@mui/material';
import Pagination from '@mui/material/Pagination';
import { toast } from 'react-toastify';
import { debounce } from 'lodash';
import styles from './index.module.scss';
import Modal from '../../Panel/Modal';
import Loading from '../../../components/MuiLoading';
import CompletedImg from '../../../media/png/check-mark.png';
import CustomSelect from '../../../components/CustomSelect';
import { shopsApi } from '../../../services/_shops';
import TableReferralLink from './TableReferralLink';
import { ReactComponent as NotFoundData } from '../../../media/svg/not-found-data.svg';
import { ReactComponent as CopyIcon } from '../../../media/svg/copyMini.svg';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';

const fieldOrder = [
  'standard_page',
  'slug',
  'name',
  'visited_count',
  'registrations_count',
  'earnings',
];

export default function ReferralLinks() {
  const { t } = useTranslation();
  const { defaultShop } = useSelector((state) => state.app);
  const [isOpen, setIsOpen] = useState(false);
  const [pageType, setPageType] = useState('1');
  const [linkName, setLinkName] = useState('');
  const [referralLink, setReferralLink] = useState('');
  const [selectedId, setSelectedId] = useState();
  const [showDetail, setShowDetail] = useState(false);
  const [detail, setDetail] = useState([]);
  const [indexed, setIndexed] = useState();
  const titles = {
    standard_page: 'Page',
    slug: t('affiliate.link'),
    name: t('affiliate.name'),
    visited_count: t('affiliate.visitedCount'),
    registrations_count: t('affiliate.registrations'),
    earnings: t('affiliate.earning'),
  };
  const notifyToast = (title, status = true) => {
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
  const [pageCount, setPageCount] = useState();
  const [page, setPage] = useState(1);

  const copyToClipBoard = useCallback(
    debounce(
      (text) => {
        navigator.clipboard.writeText(process.env.REACT_APP_AUTH + text);
        notifyToast(`${t('message.link copied to clipboard')}`);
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

  const {
    mutate: deleteReferralLink,
    isLoading: deleteLoading,
  } = shopsApi.useDeleteReferralLinks();

  function tableData(limit, offset) {
    getReferralLink(
      {
        params: {
          limit,
          offset,
        },
      },
    );
  }

  function deleteReferral() {
    deleteReferralLink(selectedId, {
      onSuccess: () => {
        setShowDetail(false);
        getReferralLink();
        notifyToast('Your referral link has been successfully deleted', true);
      },
      onError: (error) => {
        Object.keys(error.response.data).forEach((key) => {
          let errors = `${key}: ${error.response.data[key][0]}`;
          if (error.response.data.detail) {
            errors = error.response.data.detail;
          }
          notifyToast(errors, false);
        });
      },
    });
  }

  useEffect(() => {
    if (defaultShop) {
      getReferralLink();
    }
  }, [defaultShop]);

  const handleChangePage = (event, newPage) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    tableData(
      limit,
      offset,
    );
    setPage(newPage);
  };

  // eslint-disable-next-line consistent-return
  const search = (nameKey, myArray) => {
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < myArray.results.length; i++) {
      if (myArray.results[i].id === nameKey) {
        return myArray.results[i];
      }
    }
  };

  useEffect(() => {
    if (isOpen === false) {
      setLinkName('');
      setReferralLink('');
    }
  }, [isOpen]);

  const ReferralDetail = (row) => {
    setShowDetail(true);
    setSelectedId(row.id);
    const filteredItems = search(row.id, detail);
    setIndexed(filteredItems);
  };

  useEffect(() => {
    const count = listReferralLink?.data.count ?? 0;
    setPageCount(Math.ceil(count / 10));
  }, [listReferralLink]);

  const {
    mutate: generateReferrals,
    isLoading: generateLoading,
  } = shopsApi.usePostGenerateReferrals();

  function setData() {
    generateReferrals({
      name: linkName,
      page: pageType,
      slug: referralLink,
    }, {
      onSuccess: () => {
        setIsOpen(false);
        tableData();
        notifyToast(`${t('message.New Referral link was successfully created')}`, true);
      },
      onError: (error) => {
        Object.keys(error.response.data).forEach((key) => {
          let errors = `${key}_${error.response.data[key][0]}`;
          if (error.response.data.detail) {
            errors = error.response.data.detail;
          }
          notifyToast(`${t(`message.${errors}`)}`, false);
        });
      },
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
            {/* eslint-disable-next-line no-nested-ternary */}
            {(titles[field] === 'link' || titles[field] === 'Link') ? (
              <>
                <button
                  type="button"
                  className={styles.detailValue}
                  onClick={() => (titles[field].toLowerCase() === 'link') && copyToClipBoard(`ref/${indexed.slug}/`)}
                >
                  {process.env.REACT_APP_AUTH}
                  {`ref/${indexed[field]}/`}
                </button>
                {(titles[field] === 'link' || titles[field] === 'Link') && <CopyIcon height="20px" width="50px" opacity="0.5" />}
              </>
            ) : (titles[field] === 'earnings' || titles[field] === 'Earnings') ? (<span className={styles.detailValue}>{`${indexed[field]} $`}</span>) : (<span className={styles.detailValue}>{indexed[field]}</span>)}
          </div>
        )) : (<Loading />)}
        <Button variant="outlined" color="error" onClick={() => deleteReferral()}>
          {
            deleteLoading
              ? <CircularProgress color="inherit" size={25} />
              : <Typography>Delete this link</Typography>
          }
        </Button>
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
            <div className={styles.heading}>
              <div className={styles.title}>
                {t('affiliate.referralLinks')}
              </div>
              <Box className={styles.button}>
                <Button
                  variant="contained"
                  color="greenBtn"
                  size="small"
                  onClick={() => setIsOpen(!isOpen)}
                  sx={{ marginTop: '0' }}
                >
                  {t('global.create')}
                </Button>
              </Box>
            </div>
            <div className={styles.caption}>
              {t('affiliate.defaultReferralLinkTxt')}
              {/* eslint-disable-next-line react/no-unescaped-entities */}
              {t('affiliate.createOwnLink')}
              {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
              <span>
                {t('affiliate.howReferralLink')}
              </span>
              <div className={styles.buttonMobile}>
                <Button variant="contained" size="small" onClick={() => setIsOpen(!isOpen)}>
                  {t('global.create')}
                </Button>
              </div>
            </div>
          </div>
        </div>
        <Divider />
        <div className={styles.divider} />
        <TableReferralLink
          listReferralLink={listReferralLink?.data.results}
          onActionField={ReferralDetail}
        />
        {listReferralLink?.data.count === 0 && !referralLinkLoading && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexDirection: 'column',
            }}
          >
            <NotFoundData style={{ width: '25%' }} />
            <Typography>{t('global.NotFoundData')}</Typography>
          </div>
        )}
        <Stack padding="10px">
          <Pagination
            count={pageCount}
            page={page}
            shape="rounded"
            onChange={handleChangePage}
            size="small"
          />
        </Stack>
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
              <Typography variant="smallMedium" color="grayText.secondary" sx={{ opacity: '0.5' }}>
                {t('affiliate.addSlag')}
              </Typography>
              <div className={styles.linkName}>
                <FormControl fullWidth variant="filled">
                  <InputLabel htmlFor="filled-adornment-amount">{t('affiliate.ReferralLink')}</InputLabel>
                  <FilledInput
                    id="filled-adornment-amount"
                    sx={{ backgroundColor: 'baGray.main' }}
                    startAdornment={
                      (
                        <InputAdornment position="start">
                          {`${process.env.REACT_APP_AUTH}`.substr(0, 20)}
                          .../ref/
                        </InputAdornment>
                      )
                  }
                    value={referralLink}
                    onChange={(event) => setReferralLink(event.target.value)}
                  />
                </FormControl>
              </div>
              <Box display="flex" gap={1}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => setData()}
                  disabled={generateLoading}
                >
                  {
                    generateLoading
                      ? <CircularProgress color="inherit" size={25} />
                      : <Typography>{t('affiliate.createLink')}</Typography>
                  }
                </Button>
                <Button
                  variant="text"
                  color="error"
                  onClick={() => setIsOpen(false)}
                >
                  {t('affiliate.cancel')}
                </Button>
              </Box>
            </Modal>
          )}
      </div>
      {showDetail && (<DetailRenderer />)}
    </>
  );
}
