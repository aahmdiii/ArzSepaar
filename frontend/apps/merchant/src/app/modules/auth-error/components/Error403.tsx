import { FC } from 'react';
import ErrorImage from '@new-arzsepaar/assets/svg/error_img.svg?url';
import Box from '@mui/material/Box';
import { useShopContext } from '@merchant/core/context/ShopProvider';

type Auth = {
  auth?: string
}
const Error403:FC<Auth> = () => {
  const { profile } = useShopContext();
  return (
    <Box display="flex" justifyContent="center" flexDirection="column" alignItems="center" height="77vh">
      <img
        style={{width: 300, height: 300}}
        src={ErrorImage}
        className="mw-100 mh-300px theme-dark-show"
        alt=""
      />
      <h1 className="fw-bolder fs-2hx text-gray-900 mb-4">Oops!</h1>
      <div className="fw-semibold fs-6 text-gray-500 mb-7">
        {profile.status === 'APPROVED' ? (
          <span>You don't have permission to access this page.</span>
        ) : (
          <span> First you need to go through the KYC procedure </span>
        ) }
      </div>
      <div className="mb-3">
      </div>
    </Box>
  );
}

export default Error403;
