import React, { FC, useCallback } from 'react';
import { TableList, TableRowsLoader } from '@new-arzsepaar/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-arzsepaar/assets/svg/eye.svg';
import {
  headerTableReferral,
  headerTableReferralMobile,
} from '@merchant/app/modules/affiliate/core/constant';
import { toast } from 'react-toastify';
import CopyIcon from '/assets/copyMini.svg';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import useTheme from '@mui/material/styles/useTheme';
import useMediaQuery from '@mui/material/useMediaQuery';
import { ITableReferral } from '@merchant/app/modules/affiliate/core/model';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const TableReferral: FC<ITableReferral> = ({
  setOpenAction,
  tableList,
  onActionTable,
  isLoading,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('xl'));
  const isMiniMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);

  const dataHeaderReferralTable = () => {
    if (isMobile && isMiniMobile) {
      return headerTableReferralMobile;
    }
    return headerTableReferral;
  };
  return (
    <TableList headerCells={dataHeaderReferralTable()}>
      {!isLoading ? (
        <>
          {tableList.map((row) => (
            <TableRow key={row.name}>
              <TableCell
                align="center"
                sx={{ display: 'flex', justifyContent: 'center' }}
              >
                {row.name}
                {row.default && (
                  <Typography
                    variant="xxxSmallSemiBold"
                    sx={{
                      color: (theme) =>
                        (theme.palette.success as ArzSepaarColor)['main'],
                      backgroundColor: (theme) =>
                        (theme.palette.success as ArzSepaarColor)['100A'],
                      borderRadius: '4px',
                      padding: '1px 4px',
                      marginLeft: '5px',
                    }}
                  >
                    Default link
                  </Typography>
                )}
              </TableCell>
              <TableCell align="center">{row.page}</TableCell>
              <TableCell
                align="center"
                sx={{
                  display: isMiniMobile && isMiniMobile ? 'none' : 'table-cell',
                }}
                onClick={() => copyToClipboard(`${row.slug}/`)}
              >
                <Box display="flex" alignItems="center" justifyContent="center">
                  
                  <Typography
                    sx={{
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: { xs: '100px', sm: '200px' },
                      direction: 'rtl',
                      textAlign: 'right',
                      display:
                        isMiniMobile && isMiniMobile ? 'none' : 'table-cell',
                    }}
                    variant="xxSmallMedium"
                  >
                    {`${row.slug}/`}
                  </Typography>
                  <img src={CopyIcon} alt="icon" style={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }}/>
                </Box>
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  display: isMiniMobile && isMiniMobile ? 'none' : 'table-cell',
                }}
              >
                {row.earnings}
              </TableCell>
              <TableCell
                align="center"
                onClick={() => {
                  onActionTable(row);
                  setOpenAction(true);
                }}
              >
                <SvgIcon
                  sx={{ width: '20 px', height: '20px', opacity: '0.6' }}
                >
                  <EyeIcon />
                </SvgIcon>
              </TableCell>
            </TableRow>
          ))}
        </>
      ) : isMobile && isMiniMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={5} />
      )}
    </TableList>
  );
};

export default TableReferral;
