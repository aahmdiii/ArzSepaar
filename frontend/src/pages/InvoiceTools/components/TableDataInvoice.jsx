import React, { useCallback, useEffect, useState } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {
  Button,
  Box,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import moment from 'moment/moment';
import { useTranslation } from 'react-i18next';
import { debounce } from 'lodash';
import { toast } from 'react-toastify';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { ReactComponent as CopyIcon } from '../../../media/svg/copyMini.svg';
import CompletedImg from '../../../media/png/check-mark.png';
import InCompletedImg from '../../../media/png/uncheck-mark.png';
import TableList from '../../../components/TableData/dataTable';
import TableRowsLoader from '../../../components/TableSkeleton';

export default function TableDataInvoice({ invoiceList, onActionField }) {
  const { t } = useTranslation();
  const [showNewInvoice, setShowNewInvoice] = useState({});
  const TABLE_HEAD = [
    { id: 'name', label: [t('global.reference')], textAlign: 'left' },
    { id: 'orderId', label: [t('global.orderId')], textAlign: 'center' },
    { id: 'amount', label: [t('global.amount')], textAlign: 'center' },
    { id: 'link', label: [t('invoiceTools.invoicelink')], textAlign: 'center' },
    { id: 'created_at', label: [t('invoiceTools.createdAt')], textAlign: 'center' },
    { id: 'action', label: [t('global.action')], textAlign: 'center' },
  ];

  const TABLE_HEAD_MOBILE = [
    { id: 'name', label: [t('global.reference')], textAlign: 'left' },
    { id: 'amount', label: [t('global.amount')], textAlign: 'center' },
    { id: 'Created_at', label: [t('invoiceTools.createdAt')], textAlign: 'center' },
    { id: 'action', label: [t('global.action')], textAlign: 'center' },
  ];

  const TABLE_HEAD_MINI_MOBILE = [
    { id: 'name', label: [t('global.reference')], textAlign: 'center' },
    { id: 'amount', label: [t('global.amount')], textAlign: 'center' },
    { id: 'action', label: [t('global.action')], textAlign: 'center' },
  ];

  const theme = useTheme();
  useEffect(() => {
    if (invoiceList) {
      const updatedShowNewInvoice = {};
      invoiceList.map((item, index) => {
        const newIcon = (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Typography
              variant="xxxSmallSemiBold"
              sx={{
                color: 'green900.main',
                backgroundColor: 'green500.main',
                borderRadius: '4px',
                padding: '1px 4px',
              }}
            >
              New
            </Typography>
          </Box>
        );

        const date = new Date(item.created_at).toISOString();
        const firstTime = moment(date);
        const current = new Date().toISOString();
        const currentTime = moment(current);
        const diffInDays = currentTime.diff(firstTime, 'days');
        if (diffInDays > 0) {
          updatedShowNewInvoice[index] = null;
        } else {
          updatedShowNewInvoice[index] = newIcon;
        } return null;
      });
      setShowNewInvoice(updatedShowNewInvoice);
    }
  }, [invoiceList]);
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isMiniMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const validateString = (text) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    if (isMiniMobile) {
      return TABLE_HEAD_MINI_MOBILE;
    }
    if (isMobile) {
      return TABLE_HEAD_MOBILE;
    }
    return TABLE_HEAD;
  };

  const notify = (title = '', status = true) => toast.success(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const copyToClipBoard = useCallback(
    debounce(
      (text, message) => {
        navigator.clipboard.writeText(text);
        notify(`${message} copied to clipboard`);
      },
      10000,
      { leading: true, trailing: false, maxWait: 10000 },
    ),
    [],
  );

  // Call onActionField when the faEye button is clicked
  const handleEyeButtonClick = (item) => {
    onActionField(item);
  };

  const linkInvoiceLink = (invoiceLink) => `${process.env.REACT_APP_CHECKOUT}invoice/${invoiceLink}`;

  return (
    <TableList headerListLabel={dataTableLabel()}>
      {/* eslint-disable-next-line no-nested-ternary */}
      {invoiceList ? (
        invoiceList.map((item, index) => (
          <TableRow key={item.id}>
            <TableCell sx={{ textAlign: isMiniMobile ? 'center' : 'left' }} size="small">
              {validateString(item.reference)}
              {showNewInvoice[index]}
            </TableCell>
            <TableCell align="center" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(item.order_id)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.amount}
              &nbsp;
              {item.currency}
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              <Box onClick={() => copyToClipBoard(linkInvoiceLink(item.id), 'Invoice Link')} display="flex" justifyContent="center" alignItems="center">
                <Typography sx={{ cursor: 'pointer' }} variant="xxSmallMedium">
                  {`${process.env.REACT_APP_AUTH.substr(0, 16)}... ${item.id.substr(0, 5)}`}
                  ...
                </Typography>
                <CopyIcon width="20px" opacity="0.5" />
              </Box>
            </TableCell>
            <TableCell align="center" sx={{ display: isMiniMobile ? 'none' : 'table-cell' }}>
              {isMobile ? (
                <span>
                  {moment.utc(new Date(item.created_at).toISOString()).format('D MMM YYYY')}
                </span>
              ) : (
                <span>
                  {moment.utc(new Date(item.created_at).toISOString()).format('D MMM YYYY, hh:mma')}
                </span>
              )}
            </TableCell>
            <TableCell align="center">
              {' '}
              <Button onClick={() => handleEyeButtonClick(item)} sx={{ marginTop: 0 }}>
                <FontAwesomeIcon icon={faEye} color="#aadcac" />
              </Button>
            </TableCell>
          </TableRow>
        ))
        /* eslint-disable-next-line no-nested-ternary */
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : isMiniMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
}
