import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { Box, Button, Typography } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { debounce } from 'lodash';
import { toast } from 'react-toastify';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye } from '@fortawesome/free-solid-svg-icons';
import TableList from '../../../../components/TableData/dataTable';
import { ReactComponent as CopyIcon } from '../../../../media/svg/copyMini.svg';
import CompletedImg from '../../../../media/png/check-mark.png';
import InCompletedImg from '../../../../media/png/uncheck-mark.png';
import TableRowsLoader from '../../../../components/TableSkeleton';

export default function TableReferralLink({ listReferralLink, onActionField }) {
  const { t } = useTranslation();
  const TABLE_HEAD = [
    { id: 'name', label: `${t('affiliate.name')}`, textAlign: 'center' },
    { id: 'page', label: `${t('affiliate.page')}`, textAlign: 'center' },
    { id: 'link', label: `${t('affiliate.link')}`, textAlign: 'center' },
    { id: 'earning', label: `${t('affiliate.earning')}`, textAlign: 'center' },
    { id: 'action', label: `${t('global.action')}`, textAlign: 'center' },
  ];

  const TABLE_HEAD_MOBILE = [
    { id: 'name', label: `${t('affiliate.name')}`, textAlign: 'center' },
    { id: 'page', label: `${t('affiliate.page')}`, textAlign: 'center' },
    { id: 'action', label: `${t('global.action')}`, textAlign: 'center' },
  ];
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text) => {
    if (typeof text === 'string' && text !== '') {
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
  const notify = (title = '', status = true) => toast.success(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const copyToClipBoard = useCallback(
    debounce(
      (text) => {
        navigator.clipboard.writeText(text);
        notify(`${t('message.link copied to clipboard')}`);
      },
      10000,
      { leading: true, trailing: false, maxWait: 10000 },
    ),
    [],
  );

  const handleEyeButtonClick = (item) => {
    onActionField(item);
  };

  const linkReferralLink = (referralLink) => `${process.env.REACT_APP_AUTH}ref/${referralLink}/`;

  return (
    <TableList headerListLabel={dataTableLabel()}>
      {/* eslint-disable-next-line no-nested-ternary */}
      {listReferralLink ? (
        listReferralLink.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.name)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.standard_page}
            </TableCell>
            <TableCell align="center" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              <Box onClick={() => copyToClipBoard(linkReferralLink(item.slug), 'Referral link')} display="flex" justifyContent="center" alignItems="center">
                <Typography sx={{ cursor: 'pointer' }} variant="xxSmallMedium">
                  {linkReferralLink(`${item.slug.substr(0, 10)}...`)}
                </Typography>
                <CopyIcon width="20px" opacity="0.5" />
              </Box>
            </TableCell>
            <TableCell align="center" size="small" sx={{ display: isMobile ? 'none' : 'table-cell' }}>
              {`${item.earnings} $`}
            </TableCell>
            <TableCell align="center">
              {' '}
              <Button onClick={() => handleEyeButtonClick(item)} sx={{ marginTop: 0 }}>
                <FontAwesomeIcon icon={faEye} color="#aadcac" />
              </Button>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={5} />
      )}
    </TableList>
  );
}
