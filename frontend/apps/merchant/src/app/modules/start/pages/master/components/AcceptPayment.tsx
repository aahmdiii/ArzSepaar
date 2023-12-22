import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import {
  Header,
  ListItemPayment,
  StepButton,
} from '@merchant/app/modules/start/core/style/master';
import { colors } from '@new-zion/theme-ui';
import { Link, useNavigate } from 'react-router-dom';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import {useTranslation} from 'react-i18next';

const AcceptPayment = () => {
  const {t} = useTranslation();
  const navigate = useNavigate();
  return (
    <Stack
      border={`1px solid ${colors.secondary['800']}`}
      borderRadius={'8px'}
      overflow={'hidden'}
    >
      <Header>
        <Typography variant={'h2'} fontWeight={700} color={'tertiary.600'}>
          {t('start.startAcceptingPayments')}
        </Typography>
        <Typography variant={'smallMedium'} color={'primary.contrastText'}>
          {t('start.followThreeSimpleSteps')}
        </Typography>
      </Header>
      <List>
        <ListItemPayment>
          <Box display={'flex'} alignItems={'flex-start'} gap={'25px'}>
            <StepButton>
              <Typography>{t('start.step')} 1</Typography>
            </StepButton>
            <Stack width={'85%'}>
              <Typography variant={'largeBold'} color={'primary.contrastText'}>
                {t('start.verifyYourIdentity')}
              </Typography>
              <Typography
                variant={'smallMedium'}
                color={'primary.contrastText'}
                sx={{ opacity: 0.76 }}
              >
                {t('start.completeKYC')}
              </Typography>
            </Stack>
          </Box>
          <Box>
            <a href="https://in.sumsub.com/idensic/l/#/uni_8ehYo6kPRHkx4GMW">
              <Button
                sx={{
                  background: '#09BA69 !important',
                  whiteSpace: 'nowrap',
                  marginLeft: '10px',
                }}
                variant={'contained'}
              >
                {t('start.startVerification')}
              </Button>
            </a>
          </Box>
        </ListItemPayment>
        <Divider />
        <ListItemPayment>
          <Box display={'flex'} alignItems={'flex-start'} gap={'25px'}>
            <StepButton>
              <Typography>{t('start.step')} 2</Typography>
            </StepButton>
            <Stack width={'85%'}>
              <Typography variant={'largeBold'} color={'primary.contrastText'}>
                {t('start.createAShop')}
              </Typography>
              <Box display={'flex'} flexWrap={'wrap'} gap={'5px'}>
                <Typography
                  variant={'smallMedium'}
                  color={'primary.contrastText'}
                  sx={{ opacity: 0.76 }}
                >
                  {t('start.quicklySetUp')}
                </Typography>
                <Link to={'/'} style={{ textDecoration: 'unset' }}>
                  <Typography
                    variant={'smallMedium'}
                    sx={{ color: '#09BA69', opacity: 0.76 }}
                  >
                    {t('start.paymentMethods')}
                  </Typography>
                </Link>
              </Box>
            </Stack>
          </Box>
          <Box>
            <Button
              sx={{
                background: '#09BA69 !important',
                whiteSpace: 'nowrap',
                marginLeft: '10px',
              }}
              variant={'contained'}
              onClick={() => navigate('/account/shops')}
            >
              {t('global.create')}
            </Button>
          </Box>
        </ListItemPayment>
        <Divider />
        <ListItemPayment>
          <Box display={'flex'} alignItems={'flex-start'} gap={'25px'}>
            <StepButton>
              <Typography>{t('start.step')} 3</Typography>
            </StepButton>
            <Stack width={'85%'}>
              <Typography variant={'largeBold'} color={'primary.contrastText'}>
                {t('start.chooseAConvenient')}
              </Typography>
              <Box display={'flex'} flexWrap={'wrap'} gap={'5px'}>
                <Typography
                  variant={'smallMedium'}
                  color={'primary.contrastText'}
                  sx={{ opacity: 0.76 }}
                >
                  {t('start.integrateZion')}
                </Typography>
                <Link to={import.meta.env.VITE_SWAGGER} target={'_blank'} style={{ textDecoration: 'unset' }}>
                  <Typography
                    variant={'smallMedium'}
                    sx={{ color: '#09BA69', opacity: 0.76 }}
                  >
                    {t('start.apiDocumentation')}
                  </Typography>
                </Link>
                <Typography
                  variant={'smallMedium'}
                  color={'primary.contrastText'}
                  sx={{ opacity: 0.76 }}
                >
                  {t('start.orContactOur')}
                </Typography>
                <Link to={'/'} style={{ textDecoration: 'unset' }}>
                  <Typography
                    variant={'smallMedium'}
                    sx={{ color: '#09BA69', opacity: 0.76 }}
                  >
                    {t('start.technicalSupport')}
                  </Typography>
                </Link>
                <Typography
                  variant={'smallMedium'}
                  color={'primary.contrastText'}
                  sx={{ opacity: 0.76 }}
                >
                  {t('start.weWillDoEverything')}
                </Typography>
              </Box>
            </Stack>
          </Box>
          <Box>
            <Link to={import.meta.env.VITE_SWAGGER} target={'_blank'}>
              <Button
                sx={{
                  background: '#09BA69 !important',
                  whiteSpace: 'nowrap',
                  marginLeft: '10px',
                }}
                variant={'contained'}
              >
                {t('start.apiDocumentation')}
              </Button>
            </Link>
          </Box>
        </ListItemPayment>
      </List>
    </Stack>
  );
};

export default AcceptPayment;
