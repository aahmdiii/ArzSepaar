import React, {FC, useCallback} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {
  headerTableDonationLink,
  headerTableDonationLinkMiniMobile,
} from '../../../core/constant';
import {IListDonationLink} from '../../../core/model';
import EditIcon from '@new-zion/assets/svg/EditIcon.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import Box from '@mui/material/Box';
import {toast} from 'react-toastify';
import moment from 'moment/moment';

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
                  }}
                  variant="xxSmallMedium"
                >
                  {import.meta.env.VITE_CHECKOUT.substr(0, 5) +
                    '...' +
                    'donation/' +
                    item.slug}
                </Typography>
                <SvgIcon width="18px" sx={{height: '18px', opacity: 0.6}}>
                  <CopyIcon/>
                </SvgIcon>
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
              {moment(item.created_at).format('DD MMM YYYY, hh:mm a')}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              onClick={() => callBackEdit(item)}
            >
              <SvgIcon sx={{width: '20px', height: '20px', opacity: '0.6'}}>
                <EditIcon/>
              </SvgIcon>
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
