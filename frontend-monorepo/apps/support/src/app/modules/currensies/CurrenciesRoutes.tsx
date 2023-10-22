import {Route, Routes} from 'react-router-dom'
import Currencies from '@support/src/app/modules/currensies/pages/components/Currencies';
import CurrenciesContainer from '@support/src/app/modules/currensies/pages';
import Details from '@support/src/app/modules/currensies/pages/components/Details';

const CurrenciesRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route element={<CurrenciesContainer/>}>
          <Route path='/' element={<Currencies/>}/>
          <Route path='/details' element={<Details/>}/>
        </Route>
      </Route>
    </Routes>
  )
}
export default CurrenciesRoutes
