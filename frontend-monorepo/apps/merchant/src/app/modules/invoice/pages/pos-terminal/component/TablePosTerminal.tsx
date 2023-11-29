import React, { FC, useCallback } from 'react';
import { posTerminal } from '@merchant/app/modules/invoice/pages/subscribtion/core/constant';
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

  return (
    <TableList headerCells={posTerminal}>
      {!isLoadingGetPos ? (
        listTablePosTerminal.map((row) => (
          <TableRow key={row.slug} sx={{ padding: '10px !important' }}>
            <TableCell align="left" sx={{ padding: '10px !important' }}>
              <Box display="flex" alignItems="center">
                <Typography
                  whiteSpace="nowrap"
                  sx={{ cursor: 'pointer' }}
                  variant="xxSmallMedium"
                >
                  {import.meta.env.VITE_CHECKOUT}
                  pos/
                  {row.slug}
                </Typography>
                <SvgIcon
                  sx={{
                    width: '20 px',
                    height: '20px',
                    opacity: '0.6',
                    cursor: 'pointer',
                  }}
                  onClick={() =>
                    copyToClipboard(`${import.meta.env.VITE_CHECKOUT}pos/${row.slug}`)
                  }
                >
                  <MiniCopy />
                </SvgIcon>
              </Box>
            </TableCell>
            <TableCell
              onClick={() => {
                setIsOpenModal();
                setPosId(row.slug, row.id);
              }}
              align="right"
              sx={{ padding: '10px !important' }}
            >
              <SvgIcon sx={{ width: '20 px', height: '20px', opacity: '0.6' }}>
                <EditIcon />
              </SvgIcon>
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRowsLoader rowsNum={10} column={2} />
      )}
    </TableList>
  );
};

export default TablePosTerminal;
