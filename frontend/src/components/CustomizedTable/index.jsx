/* eslint-disable */
import React, {useCallback, useState} from 'react';
import { useTranslation } from 'react-i18next';
import {styled} from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, {tableCellClasses} from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {Button, Typography, useMediaQuery} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {faCircleArrowRight, faEye} from '@fortawesome/free-solid-svg-icons';
import { debounce } from 'lodash';
import { toast } from 'react-toastify';
import CompletedImg from "../../media/png/check-mark.png";
import InCompletedImg from "../../media/png/uncheck-mark.png";
import success from '../../media/png/check-mark.png';
import pending from '../../media/png/pending-mark.png';
import expired from '../../media/png/uncheck-mark.png';
import { ReactComponent as CopyIcon } from '../../media/svg/copyMini.svg';


const styleForIconColor = {
  color: '#aadcac',
};

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.body}`]: {
    fontSize: 12,
    fontWeight: '500',
  },
}));

const StyledTableHeaderCell = styled(TableCell)(({theme}) => ({
  ...theme.typography.body1,
  borderBottom: '0',
  textTransform: 'capitalize',
  color: '#94a3b8',
  textAlign: 'center',
}));

const StyledImageForStatus = styled('div')`
  img {
    width: 25px;
    height: 25px;
  },
`

const StyledTableRow = styled(TableRow)(({ status }) => {
  const colors = {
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
  };
  return {
    '&:nth-of-type(odd)': {
      backgroundColor: '#f8fafc',
    },
    '& td, & th': {
      border: 0,
      textTransform: 'capitalize',
      textAlign: 'center',
      padding: 14,
    },
    '& td': {
      fontWeight: '500',
    },
    '& td.status': {
      color: colors[status],
    },
  };
});

const statusImage = {
  success: success,
  completed: success,
  finished: success,
  expired: expired,
  rejected: expired,
  pending: pending,
  overpaid: pending,
  delayed: pending,
  underpaid: pending,
  processing: pending,
  confirming: pending,

}

export default function CustomizedTable({
  rows, rowsForMobile, onAction, itemsPerPage,
}) {
  const [page] = useState(1);
  const isMobile = useMediaQuery('(max-width:600px)');
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedRows = rows.slice(startIndex, endIndex);
  const rowsMobile = rowsForMobile.slice(startIndex, endIndex);
  const columnKeys = Object.keys(rows[0]);
  const { t } = useTranslation();

  const notify = (title = '', status = true) => toast.success(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const copyToClipBoard = useCallback(
      debounce(
          (text, message) => {
            navigator.clipboard.writeText(text);
            notify(`${t(`massage.${message} copied to clipboard`)}`);
          },
          10000,
          { leading: true, trailing: false, maxWait: 10000 },
      ),
          [],
  );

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
              {onAction && <StyledTableHeaderCell></StyledTableHeaderCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {rowsMobile.map((row) => (
              <StyledTableRow key={row.id} status={row.status || 'default'}>
                {columnKeysForResponsive.map((column) => (
                  <StyledTableCell key={column} className={column === 'status' ? 'status' : ''}>
                    {column === 'status' ? (
                      <StyledImageForStatus>
                        <img src={statusImage[`${row[column]}`]} alt="" />
                      </StyledImageForStatus>
                    ) : (
                      <div>
                        {row[column] !== null ? row[column] : '-'}
                      </div>
                    )
                    }
                  </StyledTableCell>
                ))}
                {onAction && (
                  <StyledTableCell sx={{ width: '25px' }}>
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
                  <StyledTableCell key={column} sx={{ textTransform: 'lowerCase' }} className={column === 'status' ? 'status' : ''}>
                    {column === 'Invoice Link' || column.toLowerCase() === 'link' ? (
                      <>
                        { row[column] !== null && (
                            <>
                              <button  style={{ display: 'flex', alignItems: 'center',     margin: column === 'Invoice Link' ? '0 auto' : '0'}} onClick={() => copyToClipBoard(row[column], column)}>
                                <Typography>
                                  {row[column] !== null ? row[column].toLowerCase().substr(0, 30) + '... ' : '-'}
                                </Typography>
                                <CopyIcon width="20px" opacity="0.5"/>
                              </button>
                            </>
                        ) }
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
