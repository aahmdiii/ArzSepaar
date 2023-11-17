import React, {FC} from 'react';
import {headerTableIpsOfSecurity, IIpsTable} from '@merchant/app/modules/account/pages/security/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import {colorStatus} from '@merchant/app/modules/transactions/core/constant';
import SvgIcon from '@mui/material/SvgIcon';
import TrashCan from '@new-zion/assets/svg/trashcan.svg';
import SkeletonLatestSessions
  from '@merchant/app/modules/account/pages/security/core/components/SkeletonLatestSessions';
import {TableList} from '@new-zion/theme-ui';


const IpsTable:FC<IIpsTable> = ({ ipsList, count, isLoading }) => {
  return (
    <TableList headerCells={headerTableIpsOfSecurity}>
      {isLoading ? (
        <SkeletonLatestSessions />
      ) : (
        <>
          {count === 0 ? (
            <Typography>Not Found data</Typography>
          ) : (
            <>
              {ipsList?.map((row) => (
                <TableRow key={row.address}>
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
          )}
        </>
      )}
    </TableList>
  )
}

export default IpsTable;
