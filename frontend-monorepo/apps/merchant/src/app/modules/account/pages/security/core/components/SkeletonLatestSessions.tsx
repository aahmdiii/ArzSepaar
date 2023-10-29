import React, {FC} from 'react';
import TableCell from '@mui/material/TableCell';
import moment from 'moment/moment';
import Typography from '@mui/material/Typography';
import TableRow from '@mui/material/TableRow';
import Skeleton from '@mui/material/Skeleton';


const SkeletonLatestSessions:FC = () => {
  return (
    <>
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
        <TableCell align="center">
          <Typography color='green'>
            <Skeleton />
          </Typography>
        </TableCell>
      </TableRow>
    </>
  )
}


export default SkeletonLatestSessions;
