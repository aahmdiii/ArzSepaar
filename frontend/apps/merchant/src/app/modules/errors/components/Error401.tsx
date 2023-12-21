import ErrorImage from '@new-zion/assets/svg/error_img.svg?url'
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import {useNavigate} from 'react-router-dom';
import Link from '@mui/material/Link';

const Error401 = ()=> {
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
        <Box py={2} px={5} mt={2} borderRadius={2} sx={{ backgroundColor: '#09BA69' }}>
          <Link href={`${import.meta.env.VITE_AUTH}login/`} underline={'none'} color={'secondary.main'}>
            Go to the login
          </Link>
        </Box>
      </div>
    </Box>
  );
}
export default Error401;
