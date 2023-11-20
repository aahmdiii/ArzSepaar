import React, { FC } from 'react';
import { TableList, TableRowsLoader } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {
  tableSubscriptionsHeader,
  tableSubscriptionsHeaderMobile,
} from '../core/constant';
import { ISubscriptions } from '@merchant/app/modules/invoice/core/model';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import EditIcon from '@new-zion/assets/svg/EditIcon.svg';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';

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
    if (typeof text === 'string' || typeof text === 'number') {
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
    return <Typography>{users}</Typography>;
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
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(row.order_description)}
            </TableCell>
            <TableCell align="center">
              {validateString(`${row.amount} ${row.currency}`)}
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {User(row)}
            </TableCell>
            <TableCell align="center">
              {validateString(row.interval_day)}
              &nbsp;days
            </TableCell>
            <TableCell align="center">
              <Box>
                <Button
                  onClick={() => {
                    setIsOpen(true);
                    setInformationModal(row);
                  }}
                  sx={{ margin: 0 }}
                >
                  <SvgIcon
                    sx={{ width: '20 px', height: '20px', opacity: '0.6' }}
                  >
                    <EyeIcon />
                  </SvgIcon>
                </Button>
                <Button
                  onClick={() =>
                    navigate(`/invoice-tools/subscriptions/edit/${row.id}`)
                  }
                  sx={{ margin: 0 }}
                >
                  <SvgIcon
                    sx={{
                      width: '20px',
                      height: '20px',
                      opacity: '0.6',
                    }}
                  >
                    <EditIcon />
                  </SvgIcon>
                </Button>
              </Box>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={7} />
      )}
    </TableList>
  );
};

export default TableSubscriptions;
