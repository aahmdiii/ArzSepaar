import { TableList } from '@new-zion/theme-ui';
import {
  headerPayoutWallet,
  ITablePayoutWallets,
} from '@merchant/app/modules/account/pages/security/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import SkeletonLatestSessions from '@merchant/app/modules/account/pages/security/core/components/SkeletonLatestSessions';
import React, { FC } from 'react';
import TrashCan from '@new-zion/assets/svg/trashcan.svg?url';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';
import moment from 'moment';

const TablePayoutWallets: FC<ITablePayoutWallets> = ({
  payoutWalletsList,
  count,
  isLoading,
  deleteAction,
}) => {
  const { t } = useTranslation();
  return (
    <TableList headerCells={headerPayoutWallet}>
      {isLoading ? (
        <SkeletonLatestSessions />
      ) : (
        <>
          {count === 0 ? (
            <Box textAlign="left" padding="0 0 20px 20px">
              <Typography
                variant="xMedium"
                color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
              >
                {t('global.NoDataYet')}
              </Typography>
            </Box>
          ) : (
            <>
              {payoutWalletsList?.map((row) => (
                <TableRow key={row.currency}>
                  <TableCell align="left">{row.currency}</TableCell>
                  <TableCell align="center">{row.address}</TableCell>
                  <TableCell align="center" size="small">
                    <Box>
                      {row.created_at && moment(new Date(row.created_at).toISOString()).format(
                        'D MMM YYYY, hh:mma'
                      )}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography color="error">
                      <img
                        onClick={() => deleteAction(row.id as string)}
                        style={{ width: '20px', height: ' 20px' }}
                        src={TrashCan} alt="trashcan_icon"
                      />
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </>
          )}
        </>
      )}
    </TableList>
  );
};

export default TablePayoutWallets;
