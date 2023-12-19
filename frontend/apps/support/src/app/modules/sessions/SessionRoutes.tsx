import {Route, Routes} from 'react-router-dom'
import Sessions from './page';

const SessionRoutes = () => {
  return (
    <Routes>
      <Route>
        <Route path='/' element={
          <Sessions/>
        }>
        </Route>
      </Route>
    </Routes>
  )
}
export default SessionRoutes
