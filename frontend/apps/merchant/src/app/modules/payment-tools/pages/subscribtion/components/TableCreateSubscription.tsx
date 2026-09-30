import React, { FC } from 'react';
import { dataHeaderTableCreateSubscription } from '@merchant/app/modules/payment-tools/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { TableList } from '@new-arzsepaar/theme-ui';
import { ICustomer } from '@merchant/app/modules/payment-tools/core/model';
import Close from '@new-arzsepaar/assets/svg/close-menu.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

export interface ITableCreateSubscription {
  cvsList: ICustomer[];
  isButton?: boolean;
  setEmailList?: (updatedList: ICustomer[]) => void;
}

const TableCreateSubscription: FC<ITableCreateSubscription> = ({
  cvsList,
  isButton = false,
  setEmailList,
}) => {
  const handleDeleteItem = (index: number) => {
    const updatedList = cvsList ? [...cvsList] : [];
    updatedList.splice(index, 1);
    if (setEmailList) {
      setEmailList(updatedList);
    }
  };
  return (
    <TableList headerCells={dataHeaderTableCreateSubscription}>
      {cvsList.length > 0 && (
        <>
          {cvsList.map((row, index: number) => (
            <TableRow>
              <TableCell align="left" width="15%">
                <Box
                  display="flex"
                  justifyContent="space-between"
                  alignContent="center"
                >
                  {row.email}
                  {isButton && (
                    <Button
                      variant="text"
                      size="large"
                      sx={{ marginTop: 0 }}
                      onClick={() => handleDeleteItem(index)}
                    >
                      <SvgIcon
                        sx={{
                          width: '20px',
                          height: '20px',
                        }}
                      >
                        <Close />
                      </SvgIcon>
                    </Button>
                  )}
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </>
      )}
    </TableList>
  );
};

export default TableCreateSubscription;
