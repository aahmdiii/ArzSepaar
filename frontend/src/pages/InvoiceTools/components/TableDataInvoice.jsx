import React, { useCallback } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { Button, Box, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import moment from 'moment/moment';
import { debounce } from 'lodash';
import { toast } from 'react-toastify';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { ReactComponent as CopyIcon } from '../../../media/svg/copyMini.svg';
import CompletedImg from '../../../media/png/check-mark.png';
import InCompletedImg from '../../../media/png/uncheck-mark.png';
import TableList from '../../../components/TableData/dataTable';

export default function TableDataInvoice({ invoiceList, onActionField }) {
  const { t } = useTranslation();
  const TABLE_HEAD = [
    { id: 'name', label: [t('global.reference')], textAlign: 'left' },
    { id: 'orderId', label: [t('global.orderId')], textAlign: 'left' },
    { id: 'amount', label: [t('global.amount')], textAlign: 'left' },
    { id: 'link', label: [t('invoiceTools.invoicelink')], textAlign: 'center' },
    { id: 'created_at', label: [t('invoiceTools.createdAt')], textAlign: 'left' },
    { id: 'action', label: [t('global.action')], textAlign: 'center' },
  ];

  const TABLE_HEAD_MOBILE = [
    { id: 'name', label: [t('global.reference')], textAlign: 'left' },
    { id: 'amount', label: [t('global.amount')], textAlign: 'left' },
    { id: 'Created_at', label: [t('invoiceTools.createdAt')], textAlign: 'left' },
    { id: 'action', label: [t('global.action')], textAlign: 'center' },
  ];
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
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
        notify(`${message} ${t('affiliate.copiedClipboard')}`);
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

  const linkInvoiceLink = (invoiceLink) => `${window.location.origin}/invoice/${invoiceLink}`;

  return (
    <TableList headerListLabel={dataTableLabel()}>
      {invoiceList && (
        invoiceList.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(item.order_id)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.amount}
              $
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              <Box onClick={() => copyToClipBoard(linkInvoiceLink(item.id), 'Invoice Link')} display="flex" justifyContent="center" alignItems="center">
                <Typography sx={{ cursor: 'pointer' }} variant="xxSmallMedium">
                  {linkInvoiceLink(item.id.substr(0, 5))}
                  ...
                </Typography>
                <CopyIcon width="20px" opacity="0.5" />
              </Box>
            </TableCell>
            <TableCell align="center">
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
              <Button onClick={() => handleEyeButtonClick(item)}>
                <FontAwesomeIcon icon={faEye} color="#aadcac" />
              </Button>
            </TableCell>
          </TableRow>
        ))
      )}
    </TableList>
  );
}
