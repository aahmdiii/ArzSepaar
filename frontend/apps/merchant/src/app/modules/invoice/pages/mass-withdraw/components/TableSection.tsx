import React, { FC } from 'react';
import { TableList, TableRowsLoader } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { headerMassWithdrawalTableTable } from '../../../core/constant';
import { IMassWithdrawal } from '../../../core/model';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import Typography from '@mui/material/Typography';
import moment from 'moment/moment';
import { colorStatus } from '@merchant/app/modules/transactions/core/constant';
import {Separator} from '@new-zion/theme-ui';

type ListMassWithdrawal = {
  massWithdrawalList: IMassWithdrawal[];
  setIsOpen: (event: boolean) => void;
  setInformationModal: (row: IMassWithdrawal) => void;
  isLoading: boolean;
};
const TableSection: FC<ListMassWithdrawal> = ({
  massWithdrawalList,
  setIsOpen,
  setInformationModal,
  isLoading,
}) => {
  function Total (row: IMassWithdrawal) {
    let total = 0;
    if (Array.isArray(row.withdrawals)) {
      row.withdrawals.map((item: { amount: string }) => {
        total += Number(item.amount);
      });
    }
    return <Typography variant="xxSmallMedium">{Separator(total)}</Typography>;
  }

  function User (row: IMassWithdrawal) {
    let users = 0;
    if (Array.isArray(row.withdrawals)) {
      row.withdrawals.map(() => {
        users += 1;
      });
    }
    return <Typography variant="xxSmallMedium">{users}</Typography>;
  }

  return (
    <TableList headerCells={headerMassWithdrawalTableTable}>
      {!isLoading ? (
        massWithdrawalList.map((row) => (
          <TableRow key={row.id}>
            <TableCell align="center">{row.reference}</TableCell>
            <TableCell align="center">{Total(row)}</TableCell>
            <TableCell align="center">{User(row)}</TableCell>
            <TableCell align="center">
              <Typography
                variant="xxSmallMedium"
                color={colorStatus[row.status.toLowerCase()]}
              >
                {row.status}
              </Typography>
            </TableCell>
            <TableCell align="center">
              {moment(row.created_at).format('DD MMM YYYY, hh:mm a')}
            </TableCell>
            <TableCell
              align="center"
              onClick={() => {
                setIsOpen(true);
                setInformationModal(row);
              }}
            >
              <SvgIcon sx={{ width: '20 px', height: '20px', opacity: '0.6' }}>
                <EyeIcon />
              </SvgIcon>
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
};

export default TableSection;
