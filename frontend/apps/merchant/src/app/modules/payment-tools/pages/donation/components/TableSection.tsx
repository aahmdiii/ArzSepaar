import React, {FC, useCallback} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-arzsepaar/theme-ui';
import {
  headerTableDonationLink,
  headerTableDonationLinkMiniMobile,
} from '../../../core/constant';
import {IListDonationLink} from '../../../core/model';
import EditIcon from '/assets/EditIcon.svg';
import Typography from '@mui/material/Typography';
import CopyIcon from '/assets/copyMini.svg?url';
import Box from '@mui/material/Box';
import {toast} from 'react-toastify';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

type DonationLinkProps = {
  listDonationLink?: IListDonationLink[];
  callBackEdit: (event: any) => void;
};

const TableSection: FC<DonationLinkProps> = ({
  listDonationLink,
  callBackEdit,
}) => {
  const theme = useTheme();
  const isMini = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined | number) => {
    if (typeof text === 'string' || typeof text === 'number') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    if (isMini) {
      return headerTableDonationLinkMiniMobile;
    }
    return headerTableDonationLink;
  };

  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);

  return (
    <TableList headerCells={dataTableLabel()}>
      {listDonationLink ? (
        listDonationLink.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center">
              {item.active ? (
                <Typography variant="xxSmallMedium" color="success.main">
                  Active
                </Typography>
              ) : (
                <Typography variant="xxSmallMedium" color="#FBC132">
                  Inactive
                </Typography>
              )}
            </TableCell>
            <TableCell align="center" size="small">
              <Box
                onClick={() =>
                  copyToClipboard(
                    import.meta.env.VITE_CHECKOUT +
                    'donation/' +
                    item.slug +
                    '/'
                  )
                }
                display="flex"
                alignItems="center"
                justifyContent="center"
                sx={{whiteSpace: 'nowrap'}}
              >
              <Typography
                  sx={{
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: { xs: '100px', sm: '200px' },
                    direction: 'rtl',
                    textAlign: 'right',
                  }}
                  variant="xxSmallMedium"
                >
                  {import.meta.env.VITE_CHECKOUT  +
                    'donation/' +
                    item.slug}
                </Typography>
                <img src={CopyIcon} alt="icon" style={{ width: '18px', height: '18px', opacity: 0.6, cursor: 'pointer' }} />
              </Box>
            </TableCell>
            <TableCell
              sx={{display: isMini ? 'none' : 'table-cell'}}
              align="center"
              size="small"
            >
              {validateString(item.visited_count)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{display: isMini ? 'none' : 'table-cell'}}
            >
              {validateString(item.transactions_count)}
            </TableCell>
            <TableCell
              align="center"
              sx={{display: isMini ? 'none' : 'table-cell'}}
            >
              {useFormattedDate(item.created_at, 'DD MMM YYYY, hh:mm a')}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              onClick={() => callBackEdit(item)}
            >
              <img src={EditIcon} alt="#" style={{width: '20px', height: '20px', opacity: '0.6', cursor: 'pointer'}}/>
            </TableCell>
          </TableRow>
        ))
      ) : isMini ? (
        <TableRowsLoader rowsNum={10} column={4}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={7}/>
      )}
    </TableList>
  );
};

export default TableSection;
