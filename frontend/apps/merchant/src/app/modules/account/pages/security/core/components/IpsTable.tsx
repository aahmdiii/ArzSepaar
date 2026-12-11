import React, { FC } from 'react';
import {
  headerTableIpsOfSecurity,
  IIpsTable,
} from '@merchant/app/modules/account/pages/security/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import { colorStatus } from '@merchant/app/modules/transactions/core/constant';
import TrashCan from '/assets/trashcan.svg';
import SkeletonLatestSessions from '@merchant/app/modules/account/pages/security/core/components/SkeletonLatestSessions';
import { TableList } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import moment from 'moment/moment';

const IpsTable: FC<IIpsTable> = ({ ipsList, count, isLoading, deletedIps }) => {
  const { t } = useTranslation();
  return (
    <TableList headerCells={headerTableIpsOfSecurity}>
      {isLoading ? (
        <SkeletonLatestSessions />
      ) : (
        <>
          {count === 0 ? (
            <Box textAlign="left" padding="0 0 20px 20px">
              <Typography
                variant="xMedium"
                color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
              >
                {t('global.NoDataYet')}
              </Typography>
            </Box>
          ) : (
            <>
              {ipsList?.map((row) => (
                <TableRow key={row.address}>
                  <TableCell align="left">{row.address}</TableCell>
                  <TableCell align="center">
                    <Typography
                      color={colorStatus[row.status?.toLowerCase() as string]}
                      variant="xxSmallMedium"
                    >
                      {row.status}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" size="small">
                    <Box>
                      {moment(new Date(row.created_at).toISOString()).format(
                        'D MMM YYYY, hh:mma'
                      )}
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                      <img
                        onClick={() => deletedIps(row.id)}
                        src={TrashCan}
                        alt="trashcan"
                        style={{ width: '20px', height: ' 20px', cursor: 'pointer' }}
                      />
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

export default IpsTable;
