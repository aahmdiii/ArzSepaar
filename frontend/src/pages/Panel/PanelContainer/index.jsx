import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getShops } from '../../../apis';
import { setDefault, setShops } from '../../../redux/app.slice';
import ErrorScreen from '../../../components/elements/ErrorScreen';
import ActivityIndicator from '../../../components/elements/LoadingPage';

export default function PanelContainer({ children, className }) {
  const dispatch = useDispatch();
  const { errorScreen } = useSelector((state) => state.temp);
  const [loading, setLoading] = useState(true);
  const getAllShops = () => {
    getShops().then((res) => {
      dispatch(setShops(res.data.results));
      const defShop = res.data.results.filter((i) => i.default === true)?.at(0);
      dispatch(setDefault(defShop));
      setLoading(false);
    });
  };

  useEffect(() => {
    getAllShops();
  }, []);
  function panelContainer() {
    if (loading) {
      return <ActivityIndicator />;
    }
    if (errorScreen) {
      return <ErrorScreen status={errorScreen} />;
    }
    return children;
  }
  return (
    <div className={`${className && className}`}>
      {panelContainer()}
    </div>
  );
}
