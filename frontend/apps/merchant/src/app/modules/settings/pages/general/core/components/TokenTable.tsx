import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { TableList } from '@new-zion/theme-ui';
import React, { FC, useCallback } from 'react';
import { headerTableToken } from '@merchant/app/modules/settings/pages/general/core/constant';
import SkeletonTokenTable from '@merchant/app/modules/settings/pages/general/core/components/SkeletonTokenTable';
import Typography from '@mui/material/Typography';
import { ITokenTable } from '@merchant/app/modules/settings/pages/general/core/model';
import moment from 'moment';
import CopyIcon from '@new-zion/assets/svg/copyMini.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Box from '@mui/material/Box';
import { toast } from 'react-toastify';
import { colorStatus } from '@merchant/app/modules/transactions/core/constant';

const TokenTable: FC<ITokenTable> = ({ tokenList, count, isLoading }) => {
  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);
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
                  <TableCell align="left">
                    <Box
                      onClick={() => copyToClipboard(row.token)}
                      display="flex"
                      alignItems="center"
                      sx={{ whiteSpace: 'nowrap', cursor: 'pointer' }}
                    >
                      {row.token}
                      <SvgIcon
                        width="18px"
                        sx={{ height: '18px', opacity: 0.6 }}
                      >
                        <CopyIcon />
                      </SvgIcon>
                    </Box>
                  </TableCell>
                  <TableCell align="left">
                    <Typography
                      variant="xxSmallMedium"
                      color={colorStatus['active']}
                    >
                      active
                    </Typography>
                  </TableCell>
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
  );
};

export default TokenTable;
