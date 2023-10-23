import React, {FC, ReactNode} from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import {FilterContainer, TableList} from '@new-zion/theme-ui';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableCell from '@mui/material/TableCell';
import Pagination from '@mui/material/Pagination';
import TableRow from '@mui/material/TableRow';
import {useTranslation} from 'react-i18next';
import {referralTable, referralTableHeader} from '@merchant/src/app/modules/affiliate/pages/dashboard/core/constant';

export interface IGridContainer {
  children: ReactNode,
}

export const GridContainer:FC<IGridContainer> = ({ children }) => {
  return (
    <Grid item xs={12} sm={12} md={6} lg={6} xl={4}>
      {children}
    </Grid>
  )
}

const ReferralTable:FC = () => {
  const {t} = useTranslation();
  return (
    <>
      <FilterContainer fileName="income">
        <Box display="flex" gap={2} flexWrap='wrap'>
          <Grid container spacing={2}>
            <GridContainer>
              <TextField placeholder={t('global.reference')} />
            </GridContainer>
            <GridContainer>
              <TextField placeholder={t('global.email')} />
            </GridContainer>
            <Grid item xs={12} lg={12} xl={3}>
              <TextField placeholder="Reference" />
            </Grid>
          </Grid>
        </Box>
      </FilterContainer>
      <TableList headerCells={referralTableHeader}>
        {referralTable.map((row) => (
          <TableRow key={row.transaction}>
            <TableCell align="center">
              {row.level}
            </TableCell>
            <TableCell align="center">{row.email}</TableCell>
            <TableCell align="center">{row.transaction}</TableCell>
            <TableCell align="center">
              <Typography>
                {row.amount}
              </Typography>
            </TableCell>
          </TableRow>
        ))}
      </TableList>
      <Pagination />
    </>
  )
}

export default ReferralTable;
