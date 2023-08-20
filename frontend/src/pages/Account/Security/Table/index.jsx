import React from 'react';
import { Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TableList from '../../../../components/TableData/dataTable';
import TableRowsLoader from '../../../../components/TableSkeleton';

export default function Table({ list }) {
  const { t } = useTranslation();
  const TABLE_HEAD = [
    { id: 'date', label: `${t('global.date')}`, textAlign: 'center' },
    { id: 'IP', label: `${t('account.IP')}`, textAlign: 'center' },
    { id: 'location', label: `${t('account.location')}`, textAlign: 'center' },
    { id: 'global', label: `${t('global.status')}`, textAlign: 'center' },
  ];

  const TABLE_HEAD_MOBILE = [
    { id: 'date', label: `${t('global.date')}`, textAlign: 'center' },
    { id: 'IP', label: `${t('account.IP')}`, textAlign: 'center' },
    { id: 'global', label: `${t('global.global')}`, textAlign: 'center' },
  ];
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text) => {
    if (typeof text === 'string' && text !== '') {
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
      {/* eslint-disable-next-line no-nested-ternary */}
      {list ? (
        list.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.created_at.substring(0, 10))}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.ip_address)}
            </TableCell>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {t('account.unknown')}
            </TableCell>
            <TableCell align="center" size="small">
              <Typography color="green400.main" variant="xxSmallMedium">
                {t('account.successfulLogin')}
              </Typography>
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
