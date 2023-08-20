import React from 'react';
import { useTranslation } from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TableList from '../../../../../components/TableData/dataTable';
import TableRowsLoader from '../../../../../components/TableSkeleton';

export default function TableReferrals({ listReferrals }) {
  const { t } = useTranslation();
  const TABLE_HEAD = [
    { id: 'level', label: `${t('global.level')}`, textAlign: 'center' },
    { id: 'email', label: `${t('global.email')}`, textAlign: 'center' },
    { id: 'finishedTransactions', label: `${t('affiliate.finishedTransactions')}`, textAlign: 'center' },
    { id: 'amount', label: `${t('global.amount')}`, textAlign: 'center' },
  ];

  const TABLE_HEAD_MOBILE = [
    { id: 'level', label: `${t('global.level')}`, textAlign: 'center' },
    { id: 'email', label: `${t('global.email')}`, textAlign: 'center' },
    { id: 'amount', label: `${t('global.amount')}`, textAlign: 'center' },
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

  return (
    <TableList headerListLabel={dataTableLabel()}>
      { /* eslint-disable-next-line no-nested-ternary */ }
      {listReferrals ? (
        listReferrals.map((item) => (
          <TableRow>
            <TableCell align="center" size="small">
              {item.level}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.email)}
            </TableCell>
            <TableCell align="center" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {item.transaction_count}
            </TableCell>
            <TableCell align="center" size="small">
              {item.total_amount}
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={4} />
      )}
    </TableList>
  );
}
