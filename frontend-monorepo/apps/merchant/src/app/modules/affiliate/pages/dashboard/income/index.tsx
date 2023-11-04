import React, {FC, ReactNode} from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {FilterContainer, TableList} from '@new-zion/theme-ui';
import {useTranslation} from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import Pagination from '@mui/material/Pagination';
import {
  incomeListHeaderTable,
  incomeListItems
} from '@merchant/app/modules/affiliate/pages/dashboard/core/constant';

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

const Income:FC = () => {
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
      <TableList headerCells={incomeListHeaderTable}>
        {incomeListItems.map((row) => (
          <TableRow key={row.date}>
            <TableCell align="left">
              {row.reference__icontains}
            </TableCell>
            <TableCell align="center">{row.amount}</TableCell>
            <TableCell align="center">{row.date}</TableCell>
            <TableCell align="center">
              <Typography>
                {row.email}
              </Typography>
            </TableCell>
          </TableRow>
        ))}
      </TableList>
      <Pagination />
    </>
  )
}

export default Income;
