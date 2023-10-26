import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Skeleton from '@mui/material/Skeleton';
import {ITableSkeleton} from './model';

const TableRowsLoader: FC<ITableSkeleton> = ({rowsNum, column}) => {
  return (
    <>
      {[...Array(rowsNum)].map(() => (
        <TableRow>
          {
            [...Array(column)].map(() => (
              <TableCell align="center" key={Math.random()}>
                <Skeleton animation="wave" variant="rounded"/>
              </TableCell>
            ))
          }
        </TableRow>
      ))}
    </>
  );
}

export default TableRowsLoader;
