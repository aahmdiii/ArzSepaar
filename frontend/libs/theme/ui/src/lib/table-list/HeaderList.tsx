import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import { IHeader, IHeaderCell } from './model';
import { useTranslation } from 'react-i18next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import SvgIcon from '@mui/material/SvgIcon';
import Question from '@new-arzsepaar/assets/svg/question.svg';
import Tooltip from '@mui/material/Tooltip';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';

const HeaderListTable: FC<IHeader> = ({ headerCells }) => {
  const { t } = useTranslation();
  return (
    <TableHead>
      <TableRow>
        {headerCells.map((headerCell: IHeaderCell) => (
          <TableCell
            key={headerCell.id}
            align={
              headerCell.textAlign as
                | 'center'
                | 'left'
                | 'right'
                | 'justify'
                | 'inherit'
                | undefined
            }
          >
            <Box
              display={headerCell.tooltip ? 'flex' : 'block'}
              alignItems="center"
              justifyContent={headerCell.textAlign}
            >
              {t(headerCell.label)}
              {headerCell.tooltip && (
                <Tooltip
                  sx={{ padding: '10px' }}
                  title={
                    <Typography
                      variant="xxSmallMedium"
                      color={(theme) =>
                        (theme.palette.tertiary as ArzSepaarColor)['main']
                      }
                    >
                      {headerCell.tooltip}
                    </Typography>
                  }
                  arrow
                >
                  <SvgIcon
                    sx={{ width: '18px', height: '18px', marginLeft: '5px' }}
                  >
                    <Question />
                  </SvgIcon>
                </Tooltip>
              )}
            </Box>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
};

export default HeaderListTable;
