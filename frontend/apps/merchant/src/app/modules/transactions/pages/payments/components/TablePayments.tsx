import React, { FC, useState } from 'react';
import { TableList, TableRowsLoader } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {
  colorStatus,
  iconStatus,
  paymentsListHeaderTable,
  paymentsListHeaderTableMiniMobile,
  paymentsListHeaderTableMobile,
} from '@merchant/app/modules/transactions/core/constant';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {
  IPaymentTable,
  IPaymentTableProp,
} from '@merchant/app/modules/transactions/core/model';
import moment from 'moment';
import Typography from '@mui/material/Typography';
import PaymentModal from './PaymentModal';
import PaymentDrawer from './PaymentDrawer';
import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';

const TablePayments: FC<IPaymentTableProp> = ({
  paymentsList,
  isLoading,
  count,
}) => {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [information, setInformationModal] = useState<IPaymentTable>({
    amount: '',
    commission_paid_by_user: false,
    created_at: '',
    currency: '',
    fee: '',
    deposit_block_date: '',
    deposit_hash: '',
    fee_paid_by_user: false,
    fixed_rate: false,
    id: '',
    invoice_amount: '',
    invoice_currency: '',
    invoice_reference: '',
    modified_at: '',
    order_description: '',
    order_id: '',
    outcome_amount: '',
    rate: '',
    received_amount: '',
    reference: '',
    status: '',
  });
  const isMobile = useMediaQuery(theme.breakpoints.down('xxl'));
  const isMiniMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const dataHeaderPaymentTable = () => {
    if (isMiniMobile) {
      return paymentsListHeaderTableMiniMobile;
    }
    if (isMobile) {
      return paymentsListHeaderTableMobile;
    }
    return paymentsListHeaderTable;
  };

  return (
    <>
      <TableList headerCells={dataHeaderPaymentTable()}>
        {!isLoading ? (
          <>
            {count === 0 && isLoading ? (
              <Typography>Not Found Data</Typography>
            ) : (
              <>
                {paymentsList.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell align="center">{row.reference}</TableCell>
                    <TableCell align="center">
                      {row.amount}
                      &nbsp; ({row.currency})
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ display: isMobile ? 'none' : 'table-cell' }}
                    >
                      {row.received_amount}
                      &nbsp; ({row.currency})
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ display: isMobile ? 'none' : 'table-cell' }}
                    >
                      {row.outcome_amount}
                      &nbsp; ({row.currency})
                    </TableCell>
                    <TableCell align="center">
                      <Typography
                        variant="xxSmallMedium"
                        color={colorStatus[row.status.toLowerCase()]}
                      >
                        {isMiniMobile ? (
                          <img
                            src={iconStatus[row.status.toLowerCase()]}
                            alt=""
                            width="18px"
                            height="18px"
                          />
                        ) : (
                          row.status
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ display: isMiniMobile ? 'none' : 'table-cell' }}
                    >
                      {moment(row.created_at).format('DD MMM YYYY, hh:mm a')}
                    </TableCell>
                    <TableCell
                      align="center"
                      onClick={() => {
                        setIsOpen(true);
                        setInformationModal(row);
                      }}
                    >
                      <SvgIcon
                        sx={{ width: '20 px', height: '20px', opacity: '0.6' }}
                      >
                        <EyeIcon />
                      </SvgIcon>
                    </TableCell>
                  </TableRow>
                ))}
              </>
            )}
          </>
        ) : isMobile ? (
          <TableRowsLoader rowsNum={10} column={5} />
        ) : isMiniMobile ? (
          <TableRowsLoader rowsNum={10} column={4} />
        ) : (
          <TableRowsLoader rowsNum={10} column={7} />
        )}
      </TableList>
      <PaymentModal
        setIsOpen={setIsOpen}
        isOpen={isOpen}
        listTable={information}
      />
      <PaymentDrawer
        open={isOpen}
        setOpen={setIsOpen}
        drawerPosition="bottom"
        paymentList={information}
      />
    </>
  );
};

export default TablePayments;
