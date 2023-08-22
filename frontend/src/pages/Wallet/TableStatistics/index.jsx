import React from 'react';
import { useTranslation } from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { Box, Typography } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TableList from '../../../components/TableData/dataTable';
import { IMG } from '../../../helpers/images';
import TableRowsLoader from '../../../components/TableSkeleton';

export default function TableStatistic({ list }) {
  const { t } = useTranslation();
  const TABLE_HEAD = [
    { id: 'Currency', label: [`${t('global.currency')}`], textAlign: 'left' },
    { id: 'Sum', label: [`${t('global.sum')}`], textAlign: 'right' },
  ];
  const TABLE_HEAD_MOBILE = [
    { id: 'Currency', label: [`${t('global.currency')}`], textAlign: 'left' },
    { id: 'Sum', label: [`${t('global.sum')}`], textAlign: 'right' },
  ];

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const dataTableLabel = () => {
    if (isMobile) {
      return TABLE_HEAD_MOBILE;
    }
    return TABLE_HEAD;
  };

  return (
    <TableList headerListLabel={dataTableLabel()}>
      {list ? (
        list.map((item) => (
          <TableRow key={item.id} id={item.currency_name}>
            <TableCell align="left">
              <Box display="flex" alignItems="center">
                <img
                  src={IMG[item.currency_name]}
                  alt={item.currency_name}
                  style={{ width: '24px', height: '24px', margin: 'auto 0' }}
                />
                <Typography marginLeft="5px" variant="xxSmallMedium" color="grayText.secondary">
                  {item.currency_name}
                </Typography>
              </Box>
            </TableCell>
            <TableCell align="right">
              <Typography variant="xxSmallBold" color="grayText.secondary">
                {item.balance}
              </Typography>
            </TableCell>
          </TableRow>
        ))
      )
        : <TableRowsLoader rowsNum={10} column={2} />}
    </TableList>
  );
}
