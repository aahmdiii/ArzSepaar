import React from 'react';
import { Typography } from '@mui/material';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import moment from 'moment';
import TableList from '../../../../../components/TableData/dataTable';
import TableRowsLoader from '../../../../../components/TableSkeleton';

const statusMode = {
  colorStatus: {
    Completed: '#84cc16',
    Accepting: '#FBC132',
    Pending: '#FBC132',
    confirming: '#FBC132',
  },
};
export default function TableWithdrawalHistory({ list }) {
  const TABLE_HEAD = [
    { id: 'reference', label: 'Reference', textAlign: 'center' },
    { id: 'amount', label: 'Amount', textAlign: 'center' },
    { id: 'address', label: 'Address', textAlign: 'center' },
    { id: 'createdAt', label: 'Created at', textAlign: 'center' },
    { id: 'lastUpdatedAt', label: 'Last updated at', textAlign: 'center' },
    { id: 'status', label: 'Status', textAlign: 'center' },
  ];

  const TABLE_HEAD_MOBILE = [
    { id: 'reference', label: 'Reference', textAlign: 'center' },
    { id: 'amount', label: 'Amount', textAlign: 'center' },
    { id: 'createdAt', label: 'Created at', textAlign: 'center' },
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
          <TableRow>
            <TableCell align="center" size="small">
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.amount}
              {' '}
              USDTTRC20
            </TableCell>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(item.address)}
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
              {moment.utc(new Date(item.modified_at).toISOString()).format('D MMM YYYY, hh:mma')}
            </TableCell>
            <TableCell align="center" size="small">
              <Typography color={statusMode.colorStatus[item.status]} variant="xxSmallMedium">
                {item.status}
              </Typography>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
}
