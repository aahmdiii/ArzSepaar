import {Route, Routes} from 'react-router-dom'
import Currencies from '../currencies/pages/components/Currencies';
import CurrenciesContainer from './pages';
import Details from '../currencies/pages/components/Details';

const CurrenciesRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<CurrenciesContainer/>}>
          <Route path='/' element={<Currencies/>}/>
          <Route path='/details/:currencyId' element={<Details/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default CurrenciesRoutes
