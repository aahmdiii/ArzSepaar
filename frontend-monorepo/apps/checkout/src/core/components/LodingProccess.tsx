import React from 'react';
import Backdrop from '@mui/material/Backdrop';
import {ThreeDots} from 'react-loader-spinner';

interface LoadingProps {
  open: boolean;
}

const LoadingProcess: React.FC<LoadingProps> = ({ open }) => {
  return (
    <Backdrop
      sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1, backgroundColor: 'white' }}
      open={open}
    >
      <ThreeDots
        height="80"
        width="80"
        radius="9"
        color="#4fa94d"
        ariaLabel="three-dots-loading"
        wrapperStyle={{}}
        visible
      />
    </Backdrop>
  );
};

export default LoadingProcess;
