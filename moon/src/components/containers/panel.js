import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { getShops } from "../../apis";
import { setDefault, setShops } from "../../redux/app.slice";
import Loading from "../elements/loading";
import ErrorScreen from "./error-message";

export default function Panel({ children, loading, error, className }) {
  const dispatch = useDispatch();

  const { defaultShop } = useSelector((state) => state.app);
  const { errorScreen } = useSelector((state) => state.temp);
  console.log("ErrScr", errorScreen);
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
