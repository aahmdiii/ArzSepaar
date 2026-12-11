// @ts-ignore
import ErrorImage from '@new-arzsepaar/assets/svg/error_img.svg?url'
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import {useNavigate} from 'react-router-dom';
import {FC} from 'react';

type Auth = {
  auth: string
}
const Error403:FC<Auth> = ({auth})=> {
  const navigate = useNavigate();
  return (
    <Box display="flex" justifyContent="center" flexDirection="column" alignItems="center" height="77vh">
      <img
        style={{width: 300, height: 300}}
        src={ErrorImage}
        className="mw-100 mh-300px theme-light-show"
        alt=""
      />
      <h1 className="fw-bolder fs-2qx text-gray-900 mb-4">Oops!</h1>
      <div className="fw-semibold fs-6 text-gray-500 mb-7">
        Something went wrong! Please go to the login.
      </div>
      <div className="mb-11">
      </div>
      <div className="mb-0">
        <Button variant="contained" onClick={() => navigate(`${auth}login/`)}>
          Go to the login
        </Button>
      </div>
    </Box>
  );
}
export default Error403;
