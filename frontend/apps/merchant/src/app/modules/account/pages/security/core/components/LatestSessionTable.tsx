import React, { FC } from 'react';
import { TableList } from '@new-arzsepaar/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { headerTableSecurity, headerTableMobile } from '@merchant/app/modules/account/pages/security/core/constant';
import Typography from '@mui/material/Typography';
import { ILatestSessionTable } from '@merchant/app/modules/account/pages/security/core/model';
import SkeletonLatestSessions from '@merchant/app/modules/account/pages/security/core/components/SkeletonLatestSessions';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

const LatestSessionTable: FC<ILatestSessionTable> = ({ latestSessions }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dataTableLabel = () => {
    if (isMobile) {
      return headerTableMobile;
    }
    return headerTableSecurity;
  };
  return (
    <TableList headerCells={dataTableLabel()}>
      {latestSessions.length > 0 ? (
        <>
          {latestSessions.map((row) => (
            <TableRow key={row.created_at}>
              <TableCell align="center">
                {useFormattedDate(row.created_at,'MM/DD/YYYY hh:mm')}
              </TableCell>
              <TableCell align="center">{row.ip_address}</TableCell>
              <TableCell align="center" sx={{display: isMobile ? 'none' : ''}}>unknown</TableCell>
              <TableCell align="center">
                <Typography
                  color={(theme) => (theme.palette.success as ArzSepaarColor)['200']}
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
