import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {TableList} from '@new-zion/theme-ui';
import React, {FC} from 'react';
import {headerTableToken} from '@merchant/app/modules/settings/pages/general/core/constant';
import SkeletonTokenTable from '@merchant/app/modules/settings/pages/general/core/components/SkeletonTokenTable';
import Typography from '@mui/material/Typography';
import {ITokenTable} from '@merchant/app/modules/settings/pages/general/core/model';
import moment from 'moment';

const TokenTable:FC<ITokenTable> = ({ tokenList, count, isLoading }) => {
  return (
    <TableList headerCells={headerTableToken}>
      {isLoading ? (
        <SkeletonTokenTable />
      ) : (
        <>
          {count === 0 ? (
            <Typography>Not Found data</Typography>
          ) : (
            <>
              {tokenList?.map((row) => (
                <TableRow key={row.token}>
                  <TableCell align="left">{row.token}</TableCell>
                  <TableCell align="left">
                    {moment(row.created).format('DD MMM YYYY')}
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

export default TokenTable;
