import React from 'react';
import { useTranslation } from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { Typography } from '@mui/material';
import moment from 'moment';
import TableList from '../../../../components/TableData/dataTable';
import TableRowsLoader from '../../../../components/TableSkeleton';

const statusMode = {
  colorStatus: {
    Completed: '#84cc16',
    Accepting: '#FBC132',
    Pending: '#FBC132',
    confirming: '#FBC132',
  },
};
export default function TableDataWithdraw({ list }) {
  const { t } = useTranslation();
  const TABLE_HEAD = [
    { id: 'reference', label: 'Reference', textAlign: 'center' },
    { id: 'amount', label: `${t('global.amount')}`, textAlign: 'center' },
    { id: 'address', label: 'Address', textAlign: 'center' },
    { id: 'created-at', label: 'Created at', textAlign: 'center' },
    { id: 'last-updated', label: 'Last updated at', textAlign: 'center' },
    { id: 'status', label: 'Status', textAlign: 'center' },
  ];

  const TABLE_HEAD_MOBILE = [
    { id: 'amount', label: `${t('global.amount')}`, textAlign: 'center' },
    { id: 'created-at', label: 'Created at', textAlign: 'center' },
    { id: 'status', label: 'Status', textAlign: 'center' },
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
      {list ? (
        list.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center" size="small">
              {`${item.amount} ${item.currency_name}`}
            </TableCell>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(item.address)}
            </TableCell>
            <TableCell align="center" size="small">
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
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {moment.utc(new Date(item.modified_at)).format('D MMM YYYY, hh:mma')}
            </TableCell>
            <TableCell align="center" size="small">
              <Typography color={statusMode.colorStatus[item.status]} variant="xxSmallMedium">
                {validateString(item.status)}
              </Typography>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
}
