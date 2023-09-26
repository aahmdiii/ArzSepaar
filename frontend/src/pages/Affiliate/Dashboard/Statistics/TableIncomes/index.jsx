import React from 'react';
import { useTranslation } from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import moment from 'moment/moment';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TableList from '../../../../../components/TableData/dataTable';
import TableRowsLoader from '../../../../../components/TableSkeleton';

export default function TableDataIncome({ listIncomes }) {
  const { t } = useTranslation();
  const TABLE_HEAD = [
    { id: 'reference', label: `${t('global.reference')}`, textAlign: 'left' },
    { id: 'amount', label: `${t('global.amount')}`, textAlign: 'center' },
    { id: 'date', label: `${t('global.date')}`, textAlign: 'center' },
    { id: 'email', label: `${t('global.email')}`, textAlign: 'center' },
  ];

  const TABLE_HEAD_MOBILE = [
    { id: 'reference', label: `${t('global.reference')}`, textAlign: 'center' },
    { id: 'amount', label: `${t('global.amount')}`, textAlign: 'center' },
    { id: 'date', label: `${t('global.date')}`, textAlign: 'center' },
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
      {listIncomes ? (
        listIncomes.map((item) => (
          <TableRow key={item.id}>
            <TableCell sx={{ textAlign: isMobile ? 'center' : 'left' }} size="small">
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.estimated_amount}
              {' '}
              USDT
            </TableCell>
            <TableCell align="center">
              { isMobile ? (
                <span>
                  {moment.utc(new Date(item.created_at).toISOString()).format('D MMM YYYY')}
                </span>
              ) : (
                <span>
                  {moment.utc(new Date(item.created_at).toISOString()).format('D MMM YYYY, hh:mma')}
                </span>
              ) }
            </TableCell>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {item.email}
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
