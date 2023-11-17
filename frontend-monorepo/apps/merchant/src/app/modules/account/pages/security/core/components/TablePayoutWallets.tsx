import {TableList} from '@new-zion/theme-ui';
import {headerPayoutWallet, ITablePayoutWallets} from '@merchant/app/modules/account/pages/security/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import SkeletonLatestSessions
  from '@merchant/app/modules/account/pages/security/core/components/SkeletonLatestSessions';
import React, {FC} from 'react';
import TrashCan from '@new-zion/assets/svg/trashcan.svg';
import SvgIcon from '@mui/material/SvgIcon';
import {colorStatus} from '@merchant/app/modules/transactions/core/constant';

const TablePayoutWallets:FC<ITablePayoutWallets> = ({ payoutWalletsList, count, isLoading }) => {
  return (
    <TableList headerCells={headerPayoutWallet}>
      {isLoading ? (
        <SkeletonLatestSessions />
      ) : (
        <>
          {count === 0 ?
            (<Typography>Not Found Data</Typography>) :
            (
              <>
                {payoutWalletsList?.map((row) => (
                  <TableRow key={row.currency}>
                    <TableCell align="left">
                      {row.currency}
                    </TableCell>
                    <TableCell align="left">{row.address}</TableCell>
                    <TableCell align="left">
                      <Typography color={colorStatus[row.status?.toLowerCase() as string]}>
                        {row.status}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography color='error'>
                        <SvgIcon sx={{ width: '20px', height: ' 20px' }}>
                          <TrashCan />
                        </SvgIcon>
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </>
            )
          }
        </>
      )}
    </TableList>
  )
}

export default TablePayoutWallets;
