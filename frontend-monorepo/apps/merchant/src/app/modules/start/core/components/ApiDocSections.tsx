import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';


export const ApiDocSections = () => {
  const { t } = useTranslation();
  return (
    <>
      <ZionBaseCard title="start.startReceiving" description="start.startReceivingDescription" isImage={false}>
        <Box display="flex" justifyContent="space-between" flexWrap="wrap">
          <Box>
            <Typography variant="mediumSemiBold">
              {t('start.apiDocumentation')}
            </Typography>
          </Box>
          <Box display="flex">
            <Box>
              <Button disabled>
                {t('global.download')}
              </Button>
            </Box>
            <Box>
              <Button variant="contained" disabled sx={{color: 'white'}}>
                {t('start.seeDoc')}
              </Button>
            </Box>
          </Box>
        </Box>
      </ZionBaseCard>
    </>
  )
}
