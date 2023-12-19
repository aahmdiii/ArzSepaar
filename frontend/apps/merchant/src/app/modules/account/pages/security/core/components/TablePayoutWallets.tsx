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
import TrashCan from '@new-zion/assets/svg/trashcan.svg';
import SvgIcon from '@mui/material/SvgIcon';
import { colorStatus } from '@merchant/app/modules/transactions/core/constant';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';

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
                  <TableCell align="left">{row.address}</TableCell>
                  <TableCell align="left">
                    <Typography
                      color={colorStatus[row.status?.toLowerCase() as string]}
                      variant="xxSmallMedium"
                    >
                      {row.status}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography color="error">
                      <SvgIcon
                        sx={{ width: '20px', height: ' 20px' }}
                        onClick={() => deleteAction(row.id as string)}
                      >
                        <TrashCan />
                      </SvgIcon>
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
