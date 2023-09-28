import React from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TableList from '../../../../../components/TableData/dataTable';
import TableRowsLoader from '../../../../../components/TableSkeleton';

export default function Table({ list }) {
  const TABLE_HEAD = [
    { id: 'address', label: 'Address', textAlign: 'center' },
    { id: 'status', label: 'Status', textAlign: 'center' },
    { id: 'Action', label: 'Action', textAlign: 'center' },
  ];
  const TABLE_HEAD_MOBILE = [
    { id: 'address', label: 'Address', textAlign: 'center' },
    { id: 'status', label: 'Status', textAlign: 'center' },
    { id: 'Action', label: 'Action', textAlign: 'center' },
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
              {validateString(item.a)}
            </TableCell>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(item.b)}
            </TableCell>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(item.c)}
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={3} />
      )}
    </TableList>
  );
}
