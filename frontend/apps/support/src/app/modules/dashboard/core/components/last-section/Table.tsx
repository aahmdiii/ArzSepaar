import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

import { TableRowsLoader, TableList } from '@new-arzsepaar/theme-ui';
import { headerTableRange } from '@support/app/modules/dashboard/core/constant';
import { IListRange } from '@support/app/modules/dashboard/core/model';
import RangeChart from '@support/app/modules/dashboard/core/components/last-section/RangeChart';
import Typography from '@mui/material/Typography';

type TableProps = {
  listRange: IListRange[] | undefined;
};

const TableSection: FC<TableProps> = ({ listRange }) => {
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };

  const dataTableLabel = () => {
    return headerTableRange;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listRange ? (
        listRange.map((item) => (
          <TableRow key={item.network}>
            <TableCell align="left" size="small">
              {validateString(item.network)}
            </TableCell>
            <TableCell align="left" size="small">
              {item.fee}
            </TableCell>
            <TableCell align="left" size="small">
              <Typography
                variant="xxSmallSemiBold"
                width="5%"
                marginRight="8px"
              >
                {item.fee_percentage}%
              </Typography>
              <RangeChart percent={item.fee_percentage} />
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRowsLoader rowsNum={10} column={3} />
      )}
    </TableList>
  );
};

export default TableSection;
