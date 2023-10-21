import React, {FC, ReactNode} from 'react';
import {TableList} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {headerTableSecurity, latestSessions} from '@merchant/src/app/modules/account/pages/security/constant';
import Typography from '@mui/material/Typography';

const LatestSessionTable:FC<any> = () => {
  return (
    <>
      <TableList headerCells={headerTableSecurity}>
        {latestSessions.map((row) => (
          <TableRow key={row.date}>
            <TableCell align="center">
              {row.date}
            </TableCell>
            <TableCell align="center">{row.location}</TableCell>
            <TableCell align="center">{row.Ip}</TableCell>
            <TableCell align="center">
              <Typography color={row.status ? 'green' : 'error'}>
                {row.statusMessage}
              </Typography>
            </TableCell>
          </TableRow>
        ))}
      </TableList>
    </>
  )
}

export default LatestSessionTable;
