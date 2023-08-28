import React from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { useTranslation } from 'react-i18next';
import { Button, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import moment from 'moment/moment';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TableList from '../../../../components/TableData/dataTable';
import success from '../../../../media/png/check-mark.png';
import expired from '../../../../media/png/uncheck-mark.png';
import pending from '../../../../media/png/pending-mark.png';
import TableRowsLoader from '../../../../components/TableSkeleton';

const statusMode = {
  colorStatus: {
    success: '#84cc16',
    completed: '#84cc16',
    finished: '#84cc16',
    expired: '#ff2121',
    rejected: '#ff2121',
    pending: '#FBC132',
    overpaid: '#FBC132',
    delayed: '#FBC132',
    underpaid: '#FBC132',
    processing: '#FBC132',
    confirming: '#FBC132',
  },
  imageStatus: {
    success,
    completed: success,
    finished: success,
    expired,
    rejected: expired,
    pending,
    overpaid: pending,
    delayed: pending,
    underpaid: pending,
    processing: pending,
    confirming: pending,
  },
};

export default function TransactionTableData({ transactionList, onActionField }) {
  const { t } = useTranslation();
  const TABLE_HEAD = [
    { id: 'reference', label: [t('global.reference')], textAlign: 'center' },
    { id: 'payment_amount', label: [t('transactions.paymentAmount')], textAlign: 'center' },
    { id: 'received_amount', label: [t('transactions.receiveAmount')], textAlign: 'center' },
    { id: 'outcome_amount', label: [t('transactions.outComeAmount')], textAlign: 'center' },
    { id: 'status', label: [t('global.status')], textAlign: 'center' },
    { id: 'Created_at', label: [t('transactions.createdAt')], textAlign: 'center' },
    { id: 'action', label: [t('global.action')], textAlign: 'center' },
  ];
  const TABLE_HEAD_MOBILE = [
    { id: 'reference', label: [t('global.reference')], textAlign: 'center' },
    { id: 'amount', label: [t('transactions.paymentAmount')], textAlign: 'center' },
    { id: 'status', label: [t('global.status')], textAlign: 'center' },
    { id: 'Created_at', label: [t('transactions.createdAt')], textAlign: 'center' },
    { id: 'action', label: [t('global.action')], textAlign: 'center' },
  ];
  const TABLE_HEAD_MINI_MOBILE = [
    { id: 'reference', label: [t('global.reference')], textAlign: 'center' },
    { id: 'amount', label: [t('transactions.paymentAmount')], textAlign: 'center' },
    { id: 'status', label: [t('global.status')], textAlign: 'center' },
    { id: 'action', label: [t('global.action')], textAlign: 'center' },
  ];
  const theme = useTheme();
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

  const handleEyeButtonClick = (item) => {
    onActionField(item);
  };

  return (
    <TableList headerListLabel={dataTableLabel()}>
      {/* eslint-disable-next-line no-nested-ternary */}
      {transactionList ? (
        transactionList.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center">
              {validateString(item.invoice_reference)}
            </TableCell>
            <TableCell align="center">
              {validateString(`${item.amount} ${item.currency}`)}
            </TableCell>
            <TableCell align="center" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(`${item.received_amount} ${item.currency}`)}
            </TableCell>
            <TableCell align="center" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(`${item.outcome_amount} ${item.currency}`)}
            </TableCell>
            <TableCell align="center" sx={{ '& td': { color: 'red' } }}>
              <Typography variant="xxSmallMedium" color={statusMode.colorStatus[item.status.toLowerCase()]}>
                {isMobile ? (
                  <img
                    width={17}
                    src={statusMode.imageStatus[item.status.toLowerCase()]}
                    alt={item.status}
                  />
                ) : (
                  validateString(`${item.status}`)
                )}
              </Typography>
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
      )
        /* eslint-disable-next-line no-nested-ternary */
        : isMiniMobile ? (
          <TableRowsLoader rowsNum={10} column={4} />
        ) : isMobile ? (
          <TableRowsLoader rowsNum={10} column={5} />
        ) : (
          <TableRowsLoader rowsNum={10} column={7} />
        )}
    </TableList>
  );
}
