import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {headerTableDonationLink} from '../../../../../core/constant';
import {IListDonationLink} from '../../../../../core/model';

type DonationLinkProps = {
  listDonationLink?: IListDonationLink[],
}

const TableSection: FC<DonationLinkProps> = ({listDonationLink}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined | number) => {
    if (typeof text === 'string' || typeof text === 'number') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableDonationLink;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listDonationLink ? (
        listDonationLink.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.slug)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.visited_count)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.transactions_count)}
            </TableCell>
            <TableCell align="center" size="small">
              action
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={4}/>
      )}
    </TableList>
  );
}

export default TableSection;
