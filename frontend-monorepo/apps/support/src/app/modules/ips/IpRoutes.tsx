import {Route, Routes} from 'react-router-dom';
import Ips from '../ips/pages';

const IpRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Ips/>}/>
    </Routes>
  );
};
export default IpRoutes;
