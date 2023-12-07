import { TableList, TableRowsLoader } from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import EditIcon from '@new-zion/assets/svg/EditIcon.svg';
import React, { FC } from 'react';
import { headerTableMemberShip } from '@merchant/app/modules/account/core/constant';
import moment from 'moment';
import { IMemberTeamTable } from '@merchant/app/modules/account/core/model';
import Box from '@mui/material/Box';
import { ZionColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';

const MemberTeamTable: FC<IMemberTeamTable> = ({
  memberShipList,
  count,
  isLoading,
  openEditModal,
  setId,
}) => {
  const { t } = useTranslation();
  return (
    <TableList headerCells={headerTableMemberShip}>
      {isLoading ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <>
          {count === 0 ? (
            <Box textAlign="left" padding="0 0 20px 20px">
              <Typography
                variant="xMedium"
                color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
              >
                {t('global.NoDataYet')}
              </Typography>
            </Box>
          ) : (
            <>
              {memberShipList?.map((row) => (
                <TableRow key={row.user}>
                  <TableCell align="left">{row.user}</TableCell>
                  <TableCell align="left">
                    <Typography variant="xxSmallMedium">
                      {moment(row.created_at).format('DD MMM YYYY, hh:mm a')}
                    </Typography>
                  </TableCell>
                  <TableCell
                    align="right"
                    onClick={() => {
                      openEditModal(row);
                      setId(row.id);
                    }}
                  >
                    <Typography color="error">
                      <SvgIcon
                        sx={{ width: '18px', height: ' 18px', opacity: '0.6' }}
                      >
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
  );
};

export default MemberTeamTable;
