import React, { useState } from 'react';
import { Button } from '@mui/material';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TableList from '../../../components/TableData/dataTable';
import TableRowsLoader from '../../../components/TableSkeleton';
import { ReactComponent as Eyes } from '../../../media/svg/lightEye.svg';

export default function UserTable({ list, setOpen }) {
  const TABLE_HEAD = [
    { id: 'ID', label: 'ID', textAlign: 'center' },
    { id: 'email', label: 'Email', textAlign: 'center' },
    { id: 'fullName', label: 'Full name', textAlign: 'center' },
    { id: 'partnerStatus', label: 'Partner status', textAlign: 'center' },
    { id: 'view', label: 'View', textAlign: 'center' },
  ];
  const TABLE_HEAD_MOBILE = [
    { id: 'ID', label: 'ID', textAlign: 'center' },
    { id: 'email', label: 'Email', textAlign: 'center' },
    { id: 'fullName', label: 'Full name', textAlign: 'center' },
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

  const [isHovered, setIsHovered] = useState(false);
  const handleMouseEnter = () => {
    setIsHovered(true);
  };
  const handleMouseLeave = () => {
    setIsHovered(false);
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
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {validateString(item.d)}
            </TableCell>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              <Button sx={{ marginTop: 0, cursor: 'pointer' }} onClick={() => setOpen(true)}>
                <Eyes
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  style={{ opacity: isHovered ? '1' : '0.5' }}
                />
              </Button>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={5} />
      )}
    </TableList>
  );
}
