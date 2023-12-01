import { colors, ZionBaseCard } from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Mining from '@new-zion/assets/svg/mining.svg?url';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { questions } from '@merchant/app/modules/start/core/constant/about';
import { ImageContainer, MoreQuestion } from '@merchant/app/modules/start/core/style/master';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <ZionBaseCard title="Learn more about Zion">
      <Box display={'flex'} alignItems={'center'} padding={'20px'}>
        <ImageContainer>
          <img src={Mining} alt={'mining'} />
        </ImageContainer>
        <Stack width={'55%'} gap={'20px'}>
          {questions.map((item, index) => (
            <Link to={'/'} style={{ textDecoration: 'unset' }} key={index}>
              <Typography
                component={'span'}
                sx={{
                  borderBottom: `1px dashed ${colors.primary.contrastText}`,
                }}
              >
                {item}
              </Typography>
            </Link>
          ))}
          <Link to={'/'} style={{ textDecoration: 'unset' }}>
            <MoreQuestion>More questions</MoreQuestion>
          </Link>
        </Stack>
      </Box>
    </ZionBaseCard>
  );
};

export default About;
