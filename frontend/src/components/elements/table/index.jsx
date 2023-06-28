import React, { useState } from 'react';
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { Button, useMediaQuery } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleArrowRight, faEye, faCopy } from '@fortawesome/free-solid-svg-icons';

const styleForIconColor = {
  color: '#aadcac',
};

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.body}`]: {
    fontSize: 14,
  },
}));

const StyledTableHeaderCell = styled(TableCell)(() => ({
  borderBottom: '0',
  textTransform: 'capitalize',
  color: '#94a3b8',
  textAlign: 'center',
  fontWeight: 'bold',
}));

const StyledTableRow = styled(TableRow)(({ status }) => {
  const colors = {
    success: 'green',
    completed: 'green',
    finished: 'green',
    expired: '#ff2121',
    pending: '#FBC132',
    overpaid: '#FBC132',
    delayed: '#FBC132',
    underpaid: '#FBC132',
    processing: '#FBC132',
    confirming: '#FBC132',
  };
  return {
    '&:nth-of-type(odd)': {
      backgroundColor: '#f8fafc',
    },
    '& td, & th': {
      border: 0,
      fontWeight: 'bold',
      textTransform: 'capitalize',
      textAlign: 'center',
      padding: 20,
    },
    '& td.status': {
      color: colors[status],
    },
  };
});

function CustomizedTable({
  rows, rowsForMobile, onAction, itemsPerPage,
}) {
  const [page] = useState(1);
  const isMobile = useMediaQuery('(max-width:600px)');
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedRows = rows.slice(startIndex, endIndex);
  const rowsMobile = rowsForMobile.slice(startIndex, endIndex);
  const columnKeys = Object.keys(rows[0]);

  const columnKeysForResponsive = Object.keys(rowsForMobile[0]);
  return (
    <TableContainer>
      {isMobile ? (
        <Table sx={{ minWidth: 200 }} aria-label="customized table-mobile">
          <TableHead>
            <TableRow>
              {columnKeysForResponsive.map((column) => (
                <StyledTableHeaderCell key={column}>
                  {column}
                </StyledTableHeaderCell>
              ))}
              {onAction && <StyledTableHeaderCell> </StyledTableHeaderCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {rowsMobile.map((row) => (
              <StyledTableRow key={row.id} status={row.status || 'default'}>
                {columnKeysForResponsive.map((column) => (
                  <StyledTableCell key={column} className={column === 'status' ? 'status' : ''}>
                    {row[column] !== null ? row[column] : '-'}
                  </StyledTableCell>
                ))}
                {onAction && (
                  <StyledTableCell>
                    <Button onClick={() => onAction(row)}>
                      <FontAwesomeIcon icon={faCircleArrowRight} style={styleForIconColor} />
                    </Button>
                  </StyledTableCell>
                )}
              </StyledTableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Table sx={{ minWidth: 700 }} aria-label="customized table">
          <TableHead>
            <TableRow>
              {columnKeys.map((column) => (
                <StyledTableHeaderCell key={column}>
                  {column}
                </StyledTableHeaderCell>
              ))}
              {onAction && <StyledTableHeaderCell>Action</StyledTableHeaderCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedRows.map((row) => (
              <StyledTableRow key={row.id} status={row.status || 'default'}>
                {columnKeys.map((column) => (
                  <StyledTableCell key={column} className={column === 'status' ? 'status' : ''}>
                    {/* eslint-disable-next-line no-nested-ternary */}
                    {column === 'Invoice Link' ? (
                      <>
                        {row[column] !== null ? row[column] : '-'}
                        <FontAwesomeIcon icon={faCopy} style={styleForIconColor} />
                      </>
                    ) : (
                      row[column] !== null ? row[column] : '-'
                    )}
                  </StyledTableCell>
                ))}
                {onAction && (
                  <StyledTableCell>
                    <Button onClick={() => onAction(row)}>
                      <FontAwesomeIcon icon={faEye} style={styleForIconColor} />
                    </Button>
                  </StyledTableCell>
                )}
              </StyledTableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </TableContainer>
  );
}

export default CustomizedTable;
