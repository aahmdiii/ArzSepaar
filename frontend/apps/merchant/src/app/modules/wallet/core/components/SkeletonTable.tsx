import {FC} from 'react';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Skeleton from '@mui/material/Skeleton';


const SkeletonTable:FC = () => {
  return (
    <TableRow>
      <TableCell>
        <Skeleton width='100%'/>
      </TableCell>
      <TableCell>
        <Skeleton width='100%'/>
      </TableCell>
      <TableCell align="right" sx={{ display: 'flex' }}>
        <Skeleton width='100%'/>
      </TableCell>
    </TableRow>
  )
}

export default SkeletonTable;
