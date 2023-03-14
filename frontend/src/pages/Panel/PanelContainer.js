import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getShops } from "../../apis";
import { setDefault, setShops } from "../../redux/app.slice";
import Loading from "../../components/elements/loading";
import ErrorScreen from "../../components/containers/error-message";

export default function PanelContainer({ children, loading, error, className }) {
  const dispatch = useDispatch();
  const { defaultShop } = useSelector((state) => state.app);
  const { errorScreen } = useSelector((state) => state.temp);

  const getAllShops = () => {
    getShops().then((res) => {
      dispatch(setShops(res.data.results));
      const shopId = res.data.results.find(({ id }) => id === defaultShop?.id);
      if (!defaultShop || !shopId) dispatch(setDefault(res.data.results[0]));
    });
  };

  useEffect(() => {
    getAllShops();
  }, []);

  return <div className={`${className && className}`}>{loading ? <Loading /> : errorScreen ? <ErrorScreen status={errorScreen} /> : children}</div>;
}
