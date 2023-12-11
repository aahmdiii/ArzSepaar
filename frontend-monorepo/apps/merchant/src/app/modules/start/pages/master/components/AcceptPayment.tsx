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

const AcceptPayment = () => {
  const navigate = useNavigate();
  return (
    <Stack
      border={`1px solid ${colors.secondary['800']}`}
      borderRadius={'8px'}
      overflow={'hidden'}
    >
      <Header>
        <Typography variant={'h2'} fontWeight={700} color={'tertiary.600'}>
          Start accepting payments
        </Typography>
        <Typography variant={'smallMedium'} color={'primary.contrastText'}>
          Follow three simple steps to receive cryptocurrency
        </Typography>
      </Header>
      <List>
        <ListItemPayment>
          <Box display={'flex'} alignItems={'flex-start'} gap={'25px'}>
            <StepButton>
              <Typography>Step 1</Typography>
            </StepButton>
            <Stack width={'85%'}>
              <Typography variant={'largeBold'} color={'primary.contrastText'}>
                Verify your identity
              </Typography>
              <Typography
                variant={'smallMedium'}
                color={'primary.contrastText'}
                sx={{ opacity: 0.76 }}
              >
                Complete KYC to get full access to your sales dashboard and
                payments - it won't take more than 10 minutes!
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
                Start verification
              </Button>
            </a>
          </Box>
        </ListItemPayment>
        <Divider />
        <ListItemPayment>
          <Box display={'flex'} alignItems={'flex-start'} gap={'25px'}>
            <StepButton>
              <Typography>Step 2</Typography>
            </StepButton>
            <Stack width={'85%'}>
              <Typography variant={'largeBold'} color={'primary.contrastText'}>
                Create a shop
              </Typography>
              <Box display={'flex'} flexWrap={'wrap'} gap={'5px'}>
                <Typography
                  variant={'smallMedium'}
                  color={'primary.contrastText'}
                  sx={{ opacity: 0.76 }}
                >
                  Quickly set up and start accepting cryptocurrency payments!
                  Learn more about
                </Typography>
                <Link to={'/'} style={{ textDecoration: 'unset' }}>
                  <Typography
                    variant={'smallMedium'}
                    sx={{ color: '#09BA69', opacity: 0.76 }}
                  >
                    payment methods by following the link.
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
              Create
            </Button>
          </Box>
        </ListItemPayment>
        <Divider />
        <ListItemPayment>
          <Box display={'flex'} alignItems={'flex-start'} gap={'25px'}>
            <StepButton>
              <Typography>Step 3</Typography>
            </StepButton>
            <Stack width={'85%'}>
              <Typography variant={'largeBold'} color={'primary.contrastText'}>
                Choose a convenient way to connect
              </Typography>
              <Box display={'flex'} flexWrap={'wrap'} gap={'5px'}>
                <Typography
                  variant={'smallMedium'}
                  color={'primary.contrastText'}
                  sx={{ opacity: 0.76 }}
                >
                  Integrate Zion into your business manually using the
                </Typography>
                <Link to={import.meta.env.VITE_SWAGGER} target={'_blank'} style={{ textDecoration: 'unset' }}>
                  <Typography
                    variant={'smallMedium'}
                    sx={{ color: '#09BA69', opacity: 0.76 }}
                  >
                    API documentation
                  </Typography>
                </Link>
                <Typography
                  variant={'smallMedium'}
                  color={'primary.contrastText'}
                  sx={{ opacity: 0.76 }}
                >
                  or contact our
                </Typography>
                <Link to={'/'} style={{ textDecoration: 'unset' }}>
                  <Typography
                    variant={'smallMedium'}
                    sx={{ color: '#09BA69', opacity: 0.76 }}
                  >
                    technical support
                  </Typography>
                </Link>
                <Typography
                  variant={'smallMedium'}
                  color={'primary.contrastText'}
                  sx={{ opacity: 0.76 }}
                >
                  - we will do everything for you quickly and free of charge.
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
                API Documentation
              </Button>
            </Link>
          </Box>
        </ListItemPayment>
      </List>
    </Stack>
  );
};

export default AcceptPayment;
