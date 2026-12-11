import { TableList, TableRowsLoader } from '@new-arzsepaar/theme-ui';
import Typography from '@mui/material/Typography';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import EditIcon from '/assets/EditIcon.svg';
import React, { FC } from 'react';
import { headerTableMemberShip } from '@merchant/app/modules/account/core/constant';
import { IMemberTeamTable } from '@merchant/app/modules/account/core/model';
import Box from '@mui/material/Box';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { useTranslation } from 'react-i18next';
import useFormattedDate from '@merchant/core/hooks/useFormattedDate';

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
                color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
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
                      {useFormattedDate(row.created_at, 'DD MMM YYYY, hh:mm a')}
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
                      <img src={EditIcon} alt="" style={{ width: '18px', height: ' 18px', opacity: '0.6', cursor: 'pointer' }} />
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
