// import React from 'react';
// import TableRow from '@mui/material/TableRow';
// import TableCell from '@mui/material/TableCell';
// import { Box, Radio, Typography } from '@mui/material';
// import useMediaQuery from '@mui/material/useMediaQuery';
// import { useTheme } from '@mui/material/styles';
// import { IMG } from '../../../../helpers/images';
// import TableList from '../../../../components/TableData/dataTable';
// import TableRowsLoader from '../../../../components/TableSkeleton';
//
// export default function TableCommission({ list }) {
//   const TABLE_HEAD = [
//     { id: 'currency', label: 'Currency', textAlign: 'left' },
//     { id: 'serviceCommission', label: 'Service commission', textAlign: 'right' },
//     { id: 'networkCommission', label: 'Network commission', textAlign: 'right' },
//   ];
//
//   const TABLE_HEAD_MOBILE = [
//     { id: 'currency', label: 'Currency', textAlign: 'left' },
//     { id: 'serviceCommission', label: 'Service commission', textAlign: 'right' },
//     { id: 'networkCommission', label: 'Network commission', textAlign: 'right' },
//   ];
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('md'));
//   const validateString = (text) => {
//     if (typeof text === 'string') {
//       return text;
//     }
//     return '-';
//   };
//   const dataTableLabel = () => {
//     if (isMobile) {
//       return TABLE_HEAD_MOBILE;
//     }
//     return TABLE_HEAD;
//   };
//
//   const [selectedValue, setSelectedValue] = React.useState();
//   const handleChange = (event) => {
//     setSelectedValue(event.target.value);
//   };
//
//   const controlProps = (item, item2, field, row) => ({
//     onChange: handleChange,
//     value: item,
//     name: `${item2.id}-${field}`,
//     inputProps: { 'aria-label': item },
//   });
//
//   function isChecked(item, status) {
//     if (status === false) {
//       return item === 'Shop';
//     } if (status === true) {
//       return item === 'Client';
//     }
//     return false;
//   }
//
//   return (
//     <TableList headerListLabel={dataTableLabel()}>
//       { /* eslint-disable-next-line no-nested-ternary */ }
//       {list ? (
//         list.map((item) => (
//           <TableRow key={item.id}>
//             <TableCell align="center" size="small">
//               <Box display="flex">
//                 <img
//                   src={IMG[item.currency_name]}
//                   alt={item.currency_name}
//                   style={{ marginRight: '10px' }}
//                 />
//                 <Typography variant="xxSmallSemiBold">
//                   {validateString(item.currency_name)}
//                 </Typography>
//               </Box>
//             </TableCell>
//             <TableCell align="right" size="small">
//               <Box display="flex" justifyContent="right">
//                 <Box display="flex" alignItems="center">
//                   <Radio
//                     /* eslint-disable-next-line react/jsx-props-no-spreading */
//                     {...controlProps(
//                       'shop',
//                       item,
//                       'commission_paid_by_user',
//                     )}
//                   />
//                   <Typography variant="xxSmallSemiBold">
//                     {/* {isChecked('client', item.commission_paid_by_user).toString()} */}
//                     Shop
//                   </Typography>
//                 </Box>
//                 <Box display="flex" alignItems="center">
//                   <Radio
//                     /* eslint-disable-next-line react/jsx-props-no-spreading */
//                     {...controlProps(
//                       'client',
//                       item,
//                       'commission_paid_by_user',
//                     )}
//                   />
//                   <Typography variant="xxSmallSemiBold">
//                     {/* {console.log(isChecked('client', item.commission_paid_by_user))} */}
//                     Client
//                   </Typography>
//                 </Box>
//               </Box>
//             </TableCell>
//             <TableCell align="right" size="small">
//               <Box display="flex" justifyContent="right">
//                 <Box display="flex" alignItems="center" justifyContent="right">
//                   <Radio
//                     /* eslint-disable-next-line react/jsx-props-no-spreading */
//                     {...controlProps(
//                       'shop',
//                       item,
//                       'fee_paid_by_user',
//                     )}
//                   />
//                   <Typography variant="xxSmallSemiBold">
//                     {/* {isChecked('shop', item.fee_paid_by_user)} */}
//                     Shop
//                   </Typography>
//                 </Box>
//                 <Box display="flex" alignItems="center">
//                   <Radio
//                     /* eslint-disable-next-line react/jsx-props-no-spreading */
//                     {...controlProps(
//                       'client',
//                       item,
//                       'fee_paid_by_user',
//                     )}
//                   />
//                   <Typography variant="xxSmallSemiBold">
//                     {/* {isChecked('client', item.fee_paid_by_user)} */}
//                     Client
//                   </Typography>
//                 </Box>
//               </Box>
//             </TableCell>
//           </TableRow>
//         ))
//       ) : isMobile ? (
//         <TableRowsLoader rowsNum={10} column={3} />
//       ) : (
//         <TableRowsLoader rowsNum={10} column={3} />
//       )}
//     </TableList>
//   );
// }
