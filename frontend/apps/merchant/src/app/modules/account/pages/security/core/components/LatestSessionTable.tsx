import React, { FC } from 'react';
import { TableList } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { headerTableSecurity } from '@merchant/app/modules/account/pages/security/core/constant';
import Typography from '@mui/material/Typography';
import { ILatestSessionTable } from '@merchant/app/modules/account/pages/security/core/model';
import moment from 'moment';
import SkeletonLatestSessions from '@merchant/app/modules/account/pages/security/core/components/SkeletonLatestSessions';
import { ZionColor } from '@mui/material/styles/createPalette';

const LatestSessionTable: FC<ILatestSessionTable> = ({ latestSessions }) => {
  return (
    <TableList headerCells={headerTableSecurity}>
      {latestSessions.length > 0 ? (
        <>
          {latestSessions.map((row) => (
            <TableRow key={row.created_at}>
              <TableCell align="center">
                {moment(row.created_at).format('MM/DD/YYYY hh:mm')}
              </TableCell>
              <TableCell align="center">{row.ip_address}</TableCell>
              <TableCell align="center">unknown</TableCell>
              <TableCell align="center">
                <Typography
                  color={(theme) => (theme.palette.success as ZionColor)['200']}
                  variant="xxSmallMedium"
                >
                  Success Login
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </>
      ) : (
        <SkeletonLatestSessions />
      )}
    </TableList>
  );
};

export default LatestSessionTable;
