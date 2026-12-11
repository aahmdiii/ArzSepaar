import { FC } from 'react';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { useNavigate } from 'react-router-dom';

// @ts-ignore
import ArrowLeft from '@new-arzsepaar/assets/svg/arrow-left.svg';

interface ILink {
  link: number | string;
}

const Back: FC<ILink> = ({ link }) => {
  const navigate = useNavigate();

  return (
    <Box display="flex" alignItems="center" marginBottom="15px">
      <Button
        sx={{ margin: 0 }}
        variant="text"
        size="large"
        onClick={() => navigate(link as any)}
      >
        <ArrowLeft />
        <Typography variant="mediumSemiBold">back</Typography>
      </Button>
    </Box>
  );
};

export default Back;
