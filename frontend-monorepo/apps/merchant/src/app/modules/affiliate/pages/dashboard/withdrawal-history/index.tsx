import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import {FilterContainer, TableList} from '@new-zion/theme-ui';
import React, {FC, ReactNode} from 'react';
import {useTranslation} from 'react-i18next';
import TextField from '@mui/material/TextField';
import TableCell from '@mui/material/TableCell';
import Pagination from '@mui/material/Pagination';
import TableRow from '@mui/material/TableRow';
import {headerTableWithdrawalHistory, withdrawalTable} from '../core/constant';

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

const WithdrawalHistory:FC = () => {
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
      <TableList headerCells={headerTableWithdrawalHistory}>
        {withdrawalTable.map((row) => (
          <TableRow key={row.reference__icontains}>
            <TableCell align="center">
              {row.reference__icontains}
            </TableCell>
            <TableCell align="center">{row.amount}</TableCell>
            <TableCell align="center">{row.address}</TableCell>
            <TableCell align="center">{row.createAt}</TableCell>
            <TableCell align="center">{row.lastUpdate}</TableCell>
            <TableCell align="center">{row.status}</TableCell>
          </TableRow>
        ))}
      </TableList>
      <Pagination />
    </>
  )
}

export default WithdrawalHistory;
