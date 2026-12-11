import React, { FC } from 'react';
import { TableList, TableRowsLoader } from '@new-arzsepaar/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-arzsepaar/assets/svg/eye.svg';
import {
  tableSubscriptionsHeader,
  tableSubscriptionsHeaderMobile,
} from '../core/constant';
import { ISubscriptions } from '@merchant/app/modules/payment-tools/core/model';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import EditIcon from '/assets/EditIcon.svg';
import { useNavigate } from 'react-router-dom';
import {Separator} from '@new-arzsepaar/theme-ui';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

type SubscriptionsProps = {
  subscriptionsList?: ISubscriptions[];
  setIsOpen: (event: boolean) => void;
  setInformationModal: (row: ISubscriptions) => void;
  isLoading: boolean;
};
const TableSubscriptions: FC<SubscriptionsProps> = ({
  subscriptionsList,
  setIsOpen,
  setInformationModal,
  isLoading,
}) => {
  const validateString = (text: string | undefined | number | null) => {
    if ((typeof text === 'string' && text !== '') || typeof text === 'number') {
      return text;
    }
    return '-';
  };

  function User (row: ISubscriptions) {
    let users = 0;
    if (Array.isArray(row.customers)) {
      row.customers.map(() => {
        users += 1;
      });
    }
    return <Typography variant="xxSmallMedium">{users}</Typography>;
  }

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dataTableLabel = () => {
    if (isMobile) {
      return tableSubscriptionsHeaderMobile;
    }
    return tableSubscriptionsHeader;
  };

  const navigate = useNavigate();

  return (
    <TableList headerCells={dataTableLabel()}>
      {!isLoading ? (
        subscriptionsList?.map((row) => (
          <TableRow key={row.id}>
            <TableCell align="center">
              {validateString(row.reference)}
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(row.order_id)}
            </TableCell>
            <TableCell align="center">
              {Separator(`${row.amount} ${row.currency}`)}
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {User(row)}
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(row.interval_day)}
              &nbsp;days
            </TableCell>
            <TableCell align="center">
              {row.active ? (
                <Typography variant="xxSmallMedium" color="success.main">
                  Active
                </Typography>
              ) : (
                <Typography variant="xxSmallMedium" color="#FBC132">
                  Inactive
                </Typography>
              )}
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {useFormattedDate(row.created_at, 'D MMM YYYY, hh:mma')}
            </TableCell>
            <TableCell align="center">
              <Box>
                <SvgIcon
                  sx={{ width: '18 px', height: '18px', opacity: '0.6' }}
                  onClick={() => {
                    setIsOpen(true);
                    setInformationModal(row);
                  }}
                >
                  <EyeIcon />
                </SvgIcon>
                  <img
                    onClick={() =>
                      navigate(`/payment-tools/subscriptions/edit/${row.id}`)
                    }
                    src={EditIcon}
                    alt=""
                    style={{
                    width: '18px',
                    height: '18px',
                    opacity: '0.6',
                    marginLeft: '5px',
                    cursor: 'pointer'
                  }}/>
              </Box>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={8} />
      )}
    </TableList>
  );
};

export default TableSubscriptions;
