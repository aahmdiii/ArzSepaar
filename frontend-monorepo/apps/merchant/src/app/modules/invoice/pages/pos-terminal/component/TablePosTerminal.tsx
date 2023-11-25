import { FC, useCallback } from 'react';
import { posTerminal } from '@merchant/app/modules/invoice/pages/subscribtion/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { TableList } from '@new-zion/theme-ui';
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
}

const TablePosTerminal: FC<ITablePosTerminal> = ({
  setIsOpenModal,
  listTablePosTerminal,
  setPosId,
}) => {
  const copyToClipboard = useCallback((text: string) => {
    toast.success('Copy to clipboard');
    navigator.clipboard.writeText(text);
  }, []);

  return (
    <TableList headerCells={posTerminal}>
      {listTablePosTerminal.map((row) => (
        <TableRow key={row.slug} sx={{ padding: '10px !important' }}>
          <TableCell align="left" sx={{ padding: '10px !important' }}>
            <Box display="flex" alignItems="center">
              <Typography
                maxWidth="200px"
                overflow="hidden"
                whiteSpace="nowrap"
                textOverflow="ellipsis"
                sx={{  cursor: 'default' }}
              >
                https://zion.ae/pos-terminal/
                {row.slug}
              </Typography>
              <SvgIcon
                sx={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }}
                onClick={() =>
                  copyToClipboard(`https://zion.ae/pos-terminal/${row.slug}`)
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
      ))}
    </TableList>
  );
};

export default TablePosTerminal;
