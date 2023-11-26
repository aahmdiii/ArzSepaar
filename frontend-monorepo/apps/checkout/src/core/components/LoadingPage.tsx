import React, { FC } from 'react';
import { ThreeDots } from 'react-loader-spinner';
import Backdrop from '@mui/material/Backdrop';

type Props = {
  open: boolean;
};
const LoadingPages: FC<Props> = ({ open }) => {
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

export default LoadingPages;
