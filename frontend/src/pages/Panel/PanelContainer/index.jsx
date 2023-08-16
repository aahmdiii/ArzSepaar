import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import ErrorScreen from '../../../components/ErrorScreen';
import ActivityIndicator from '../../../components/LoadingPage';

export default function PanelContainer({ children, className }) {
  const { errorScreen } = useSelector((state) => state.temp);
  const [loading] = useState(true);
  const getAllShops = () => {
    console.log('data');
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
