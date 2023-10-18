import {FC} from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';
import {TableRowsLoader, TableList} from '@new-zion/theme-ui';
import {IList} from '@support/src/app/modules/user/core/model';

const TableSection: FC<IList> = ({list}) => {
  const TABLE_HEAD = [
    {id: 'ID', label: 'ID', textAlign: 'center'},
    {id: 'email', label: 'Email', textAlign: 'center'},
    {id: 'fullName', label: 'Full name', textAlign: 'center'},
    {id: 'partnerStatus', label: 'Partner status', textAlign: 'center'},
  ];
  const TABLE_HEAD_MOBILE = [
    {id: 'ID', label: 'ID', textAlign: 'center'},
    {id: 'email', label: 'Email', textAlign: 'center'},
    {id: 'fullName', label: 'Full name', textAlign: 'center'},
  ];
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    if (isMobile) {
      return TABLE_HEAD_MOBILE;
    }
    return TABLE_HEAD;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {list ? (
        list.map((item: any) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small" sx={{display: isMobile ? 'none' : 'table-cell'}}>
              {validateString(item.a)}
            </TableCell>
            <TableCell align="center" size="small" sx={{display: isMobile ? 'none' : 'table-cell'}}>
              {validateString(item.b)}
            </TableCell>
            <TableCell align="center" size="small" sx={{display: isMobile ? 'none' : 'table-cell'}}>
              {validateString(item.c)}
            </TableCell>
            <TableCell align="center" size="small" sx={{display: isMobile ? 'none' : 'table-cell'}}>
              {validateString(item.d)}
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3}/>
      ) : (
        <TableRowsLoader rowsNum={10} column={5}/>
      )}
    </TableList>
  );
}

export default TableSection;
