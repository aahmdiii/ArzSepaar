import React, { useState } from 'react';
import { styled } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Pagination from '@mui/material/Pagination';
import {
  Button, Stack, useMediaQuery,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faCircleArrowRight } from '@fortawesome/free-solid-svg-icons';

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

function getStatusColor(status) {
  let color;
  if (status === 'Success' || status === 'Completed' || status === 'finished') {
    color = 'green';
  } else if (status === 'Overpaid' || status === 'Delayed' || status === 'Underpaid' || status === 'processing') {
    color = '#FBC132';
  } else if (status === 'Expired') {
    color = '#ff2121';
  } else {
    color = 'inherit';
  }
  return color;
}

const StyledTableRow = styled(TableRow)(({ status }) => ({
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
    color: getStatusColor(status),
  },
}));

function CustomizedTable({
                           rows, rowsForMobile, onAction, pageCount, itemsPerPage,
                         }) {
  const [page, setPage] = useState(1);
  const isMobile = useMediaQuery('(max-width:600px)');

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedRows = rows.slice(startIndex, endIndex);
  const rowsMobile = rowsForMobile.slice(startIndex, endIndex);
  const columnKeys = Object.keys(rows[0]);

  const columnKeysForResponsive = Object.keys(rowsForMobile[0]);
  return (
      <TableContainer component={Paper}>
        {isMobile ? (
            <Table sx={{ minWidth: 300 }} aria-label="customized table">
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
                            {row[column] !== undefined ? row[column] : '-'}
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
                            {row[column] !== undefined ? row[column] : '-'}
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
        <Stack>
          <Pagination
              count={pageCount}
              page={page}
              shape="rounded"
              showFirstButton={pageCount}
              showLastButton={pageCount}
              onChange={handleChangePage}
              size="small"
          />
        </Stack>
      </TableContainer>
  );
}

export default CustomizedTable;
