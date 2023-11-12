import React from 'react';
import {ThreeDots} from 'react-loader-spinner';
import Backdrop from '@mui/material/Backdrop';

interface LoadingProps {
  open: boolean;
}

const Loading: React.FC<LoadingProps> = ({ open }) => {
  return (
    <Backdrop
      sx={{ background: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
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

export default Loading;
