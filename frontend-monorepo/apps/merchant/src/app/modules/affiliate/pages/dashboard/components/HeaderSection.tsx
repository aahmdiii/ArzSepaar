import {FC} from 'react';
import {WarningBox} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';

const HeaderSection:FC = () => {
  const { t } = useTranslation();
  return (
    <WarningBox>
      <Box display="flex" flexDirection="column">
        <Typography variant="xLarge" >
          {t('affiliate.dashboard.header.title')}
        </Typography>
        <Box lineHeight={2  }>
          <Typography variant="smallMedium">
            {t('affiliate.dashboard.header.description')}
            <span style={{ color: '#65B567' }}>
              {t('affiliate.dashboard.header.moreDescription')}
            </span>
            <br/>
            {t('affiliate.dashboard.header.descriptionSecond')}
          </Typography>
        </Box>
        <Box mt={2}>
          <Button variant="contained" disabled={true}>
            {t('affiliate.dashboard.header.buttonTitle')}

          </Button>
        </Box>
      </Box>
    </WarningBox>
  )
}

export default HeaderSection;
