import React, { FC, useCallback } from 'react';
import {
  posTerminal,
  posTerminalMobile,
} from '@merchant/app/modules/payment-tools/pages/subscribtion/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { TableList, TableRowsLoader } from '@new-arzsepaar/theme-ui';
import EditIcon from '/assets/EditIcon.svg';
import { toast } from 'react-toastify';
import MiniCopy from '/assets/copyMini.svg?url';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IPosDto } from '@merchant/app/modules/payment-tools/core/model';
import useMediaQuery from '@mui/material/useMediaQuery';
import useTheme from '@mui/material/styles/useTheme';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

export interface ITablePosTerminal {
  listTablePosTerminal: IPosDto[];
  setIsOpenModal: () => void;
  setPosId: (event: string, slugId: string) => any;
  isLoadingGetPos: boolean;
}

const TablePosTerminal: FC<ITablePosTerminal> = ({
  setIsOpenModal,
  listTablePosTerminal,
  setPosId,
  isLoadingGetPos,
}) => {
  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);

  const validateString = (text: string | undefined | number | null) => {
    if ((typeof text === 'string' && text !== '') || typeof text === 'number') {
      return text;
    }
    return '-';
  };
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const dataHeader = () => {
    if (isMobile) {
      return posTerminalMobile;
    }
    return posTerminal;
  };

  return (
    <TableList headerCells={dataHeader()}>
      {!isLoadingGetPos ? (
        listTablePosTerminal.map((row) => (
          <TableRow key={row.slug} sx={{ padding: '10px !important' }}>
            <TableCell align="center">
              {validateString(row.reference)}
            </TableCell>
            <TableCell align="center" sx={{ padding: '10px !important' }}>
              <Box
                onClick={() =>
                  copyToClipboard(
                    `${import.meta.env.VITE_CHECKOUT}pos/${row.slug}`
                  )
                }
                display="flex"
                alignItems="center"
                justifyContent="center"
                sx={{ whiteSpace: 'nowrap' }}
              >
                <Typography
                  sx={{
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: { xs: '100px', sm: '200px' },
                    direction: 'rtl',
                    textAlign: 'right',
                  }}
                  variant="xxSmallMedium"
                >
                  {import.meta.env.VITE_CHECKOUT  +
                    'pos/' +
                    row.slug}
                </Typography>
                <img src={MiniCopy} alt="" style={{
                  width: '18 px',
                  height: '18px',
                  opacity: '0.6',
                  cursor: 'pointer',
                }}/>
              </Box>
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {useFormattedDate(row.created_at, 'DD MMM YYYY, hh:mm a')}
            </TableCell>
            <TableCell
              onClick={() => {
                setIsOpenModal();
                setPosId(row.slug, row.id);
              }}
              align="center"
              sx={{ padding: '10px !important' }}
            >
              <img src={EditIcon} alt="" style={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }} />
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={4} />
      )}
    </TableList>
  );
};

export default TablePosTerminal;
