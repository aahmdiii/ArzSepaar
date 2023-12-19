import React, { FC, useCallback } from 'react';
import {
  posTerminal,
  posTerminalMobile,
} from '@merchant/app/modules/invoice/pages/subscribtion/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { TableList, TableRowsLoader } from '@new-zion/theme-ui';
import EditIcon from '@new-zion/assets/svg/EditIcon.svg';
import SvgIcon from '@mui/material/SvgIcon';
import { toast } from 'react-toastify';
import MiniCopy from '@new-zion/assets/svg/copyMini.svg';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { IPosDto } from '@merchant/app/modules/invoice/core/model';
import moment from 'moment/moment';
import useMediaQuery from '@mui/material/useMediaQuery';
import useTheme from '@mui/material/styles/useTheme';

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
                  whiteSpace="nowrap"
                  sx={{ cursor: 'pointer' }}
                  variant="xxSmallMedium"
                >
                  {import.meta.env.VITE_CHECKOUT.substr(0, 10) +
                    '...' +
                    'pos/' +
                    row.slug}
                </Typography>
                <SvgIcon
                  sx={{
                    width: '18 px',
                    height: '18px',
                    opacity: '0.6',
                    cursor: 'pointer',
                  }}
                >
                  <MiniCopy />
                </SvgIcon>
              </Box>
            </TableCell>
            <TableCell
              align="center"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {moment(row.created_at).format('DD MMM YYYY, hh:mm a')}
            </TableCell>
            <TableCell
              onClick={() => {
                setIsOpenModal();
                setPosId(row.slug, row.id);
              }}
              align="center"
              sx={{ padding: '10px !important' }}
            >
              <SvgIcon sx={{ width: '20 px', height: '20px', opacity: '0.6' }}>
                <EditIcon />
              </SvgIcon>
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
