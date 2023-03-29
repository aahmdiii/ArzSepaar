import axios from "axios";
import Cookies from "js-cookie";
import store from "../redux/store";
import { setError } from "../redux/temp.slice";
const DEBUG = process.env.NODE_ENV === "development";

let APIKit = axios.create({
  timeout: 30000,
});

APIKit.interceptors.request.use(
  (config) => {
    if (DEBUG === true) {
      config.headers["Authorization"] = "Basic bWF4QHppb24uYWU6bWF4";
    }
    const cookieValue = document.cookie
      .split("; ")
      .find((row) => row.startsWith("csrftoken="))
      ?.split("=")[1];
    config.headers["X-CSRFToken"] = cookieValue;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

APIKit.interceptors.response.use(
  (res) => {
    return res;
  },
  (err) => {
    if (err?.response) console.log("Axios-Error", err.response);
    if (err.response.status) {
      store.dispatch(setError(err.response.status));
    }
    // return Promise.reject([
    //   err.response?.data?.statusCode,
    //   Array.isArray(err.response?.data?.message) ? err.response?.data?.message[0] : err.response?.data?.message,
    // ]);
    return Promise.reject(err);
  }
);

export default APIKit;
