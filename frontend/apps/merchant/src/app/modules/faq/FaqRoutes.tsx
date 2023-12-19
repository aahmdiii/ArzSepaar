import {Navigate, Route, Routes} from 'react-router-dom';
import Faq from '@merchant/app/modules/faq/pages';


const FaqRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path="/" element={<Faq />} />
      </Route>
      <Route path='*' element={<Navigate to={'/error/404'} />} />
    </Routes>
  )
}

export default FaqRoutes;
