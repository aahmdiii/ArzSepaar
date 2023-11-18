import {TableList} from '@new-zion/theme-ui';
import SkeletonLatestSessions
  from '@merchant/app/modules/account/pages/security/core/components/SkeletonLatestSessions';
import Typography from '@mui/material/Typography';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EditIcon from '@new-zion/assets/svg/EditIcon.svg';
import React, {FC} from 'react';
import {headerTableMemberShip} from '@merchant/app/modules/account/core/constant';
import moment from 'moment';
import {IMemberTeamTable} from '@merchant/app/modules/account/core/model';

const MemberTeamTable:FC<IMemberTeamTable> = ({ memberShipList, count, isLoading, openEditModal }) => {
  return (
    <TableList headerCells={headerTableMemberShip}>
      {isLoading ? (
        <SkeletonLatestSessions />
      ) : (
        <>
          {count === 0 ? (
            <Typography>Not Found data</Typography>
          ) : (
            <>
              {memberShipList?.map((row) => (
                <TableRow key={row.user}>
                  <TableCell align="left">{row.user}</TableCell>
                  <TableCell align="left">
                    <Typography>
                      {moment(row.created_at).format('DD MMM YYYY hh:mm a')}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" onClick={() => openEditModal(row)}>
                    <Typography color='error'>
                      <SvgIcon sx={{ width: '20px', height: ' 20px' }}>
                        <EditIcon />
                      </SvgIcon>
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </>
          )}
        </>
      )}
    </TableList>
  )
}

export default MemberTeamTable;
