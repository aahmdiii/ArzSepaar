import React, {FC} from 'react';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import TableRow from '@mui/material/TableRow';
import Skeleton from '@mui/material/Skeleton';

const SkeletonTokenTable: FC = () => {
  return (
    <TableRow>
      <TableCell align="center">
        <Skeleton />
      </TableCell>
      <TableCell align="center">
        <Skeleton />
      </TableCell>
      <TableCell align="center">
        <Skeleton />
      </TableCell>
    </TableRow>
  );
};

export default SkeletonTokenTable;
