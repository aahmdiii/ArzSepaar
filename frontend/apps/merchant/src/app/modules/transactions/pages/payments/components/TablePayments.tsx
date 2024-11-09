import React, {FC, useState} from 'react';
import {TableList, TableRowsLoader} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {
  colorStatus,
  iconStatus,
  paymentsListHeaderTable,
  paymentsListHeaderTableMiniMobile,
  paymentsListHeaderTableMobile,
} from '@merchant/app/modules/transactions/core/constant';
import EyeIcon from '/assets/eye.svg';
import {
  IPaymentTable,
  IPaymentTableProp,
} from '@merchant/app/modules/transactions/core/model';
import Typography from '@mui/material/Typography';
import PaymentModal from './PaymentModal';
import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';
import {Separator} from '@new-zion/theme-ui';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import {useMutation} from '@tanstack/react-query';
import {transactions} from '@merchant/app/modules/transactions/core/services';
import {toast} from 'react-toastify';
import { changeCoinCode } from '@new-zion/helper';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

const TablePayments: FC<IPaymentTableProp> = ({
  paymentsList,
  isLoading,
  count,
  getPaymentsTransactions,
  filterProps
}) => {
  const theme = useTheme();
  const {currentShop} = useShopContext();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [information, setInformationModal] = useState<IPaymentTable>({
    amount: '',
    commission_paid_by_user: false,
    coin_code: '',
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
  const {mutate: postResolve, isLoading: loading} = useMutation(
    transactions.usePostResolve
  );
  const resolve = () => {
    postResolve({params: {shopId: currentShop?.id, id: information.id}}, {
      onSuccess: ({data}) => {
        toast.success('Status has resolved successfully');
        setIsOpen(false);
        getPaymentsTransactions(filterProps);
      }
    });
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
                      {Separator(row.amount)}
                      &nbsp; {changeCoinCode(row.coin_code)}
                      {row.network_token_standard && ` (${row.network_token_standard})`}
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{display: isMobile ? 'none' : 'table-cell'}}
                    >
                      {Separator(row.received_amount)}
                      &nbsp; {changeCoinCode(row.coin_code)}
                      {row.network_token_standard && ` (${row.network_token_standard})`}
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{display: isMobile ? 'none' : 'table-cell'}}
                    >
                      {Separator(row.outcome_amount)}
                      &nbsp; {changeCoinCode(row.coin_code)}
                      {row.network_token_standard && ` (${row.network_token_standard})`}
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
                      sx={{display: isMiniMobile ? 'none' : 'table-cell'}}
                    >
                      {useFormattedDate(row.created_at,'DD MMM YYYY, hh:mm a')}
                    </TableCell>
                    <TableCell
                      align="center"
                      onClick={() => {
                        setIsOpen(true);
                        setInformationModal(row);
                      }}
                    >
                      <img src={EyeIcon} alt="#" style={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }}/>
                    </TableCell>
                  </TableRow>
                ))}
              </>
            )}
          </>
        ) : isMobile ? (
          <TableRowsLoader rowsNum={10} column={5}/>
        ) : isMiniMobile ? (
          <TableRowsLoader rowsNum={10} column={4}/>
        ) : (
          <TableRowsLoader rowsNum={10} column={7}/>
        )}
      </TableList>
      <PaymentModal
        setIsOpen={setIsOpen}
        isOpen={isOpen}
        listTable={information}
        resolve={resolve}
        loading={loading}
      />
    </>
  );
};

export default TablePayments;
