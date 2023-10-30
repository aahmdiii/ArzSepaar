import {FC} from 'react';
import {MainContainer} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import LatestSessionTable from '@merchant/app/modules/account/pages/security/core/components/LatestSessionTable';
import Pagination from '@mui/material/Pagination';
import {useTranslation} from 'react-i18next';
import {ILatestSessionTable} from '@merchant/app/modules/account/pages/security/core/model';

const SecurityBottomSection:FC<ILatestSessionTable> = ({ latestSessions }) => {
  const { t } = useTranslation();
  return (
    <Box mt={3}>
      <MainContainer>
        <Box borderRadius={4} mt={2} width="100%" paddingX={2} paddingBottom={2}>
          <Box display="flex" flexDirection="column" mb={2}>
            <Typography variant="xLarge">
              {t('account.security.titleTable')}
            </Typography>
            <Typography variant="medium" color="GrayText">
              {t('account.security.tableDescription')}
            </Typography>
          </Box>
        </Box>
        <Divider />
        <LatestSessionTable latestSessions={latestSessions} />
      </MainContainer>
      <Box mt={2}>
        <Pagination/>
      </Box>
    </Box>
  )
}

export default SecurityBottomSection;
