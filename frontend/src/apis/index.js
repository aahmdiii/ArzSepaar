import axios from "./http";
import {
  SHOPS,
  SHOP,
  TRANSACTIONS,
  NETWORK_PERCENTAGE,
  PROFILE,
  PUBLIC_SHOPS,
  ORDERS,
  ORDER,
  SESSIONS,
  CREATE_WITH_PASSWORD,
  UPDATE_WITH_PASSWORD,
  UPDATE_WITH_PASSWORD_SHOP,
  WITHDRAWALS,
  ORDER_INSTANCE,
  GENERATE_PAYMENT,
  GENERATE_TOKEN,
  WITHDRAWALS_PER_PAGE,
  INVOICES_PER_PAGE,
  CURRENCIES,
  GENERATE_INVOICE,
} from "../configs/urls";

export const getShops = () => {
  return axios
    .get(SHOPS(), { withCredentials: true })
    .then((res) => {
      return res;
    })
    .catch((err) => {
      if (err?.response?.data) return err.response.data;
      else return { status: 0, error: err };
    });
};

export const getShop = (id) => {
  return axios
    .get(SHOP(id), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.data) return err.response.data;
      else return { status: 0, error: err };
    });
};

export const getTransactions = (address) => {
  return axios
    .get(TRANSACTIONS(address), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.data) return err.response.data;
      else return { status: 0, error: err };
    });
};

export const getNetworkPercentage = (gt, lt) => {
  return axios
    .get(NETWORK_PERCENTAGE(gt, lt), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.data) return err.response.data;
      else return { status: 0, error: err };
    });
};

export const getProfile = () => {
  return axios
    .get(PROFILE(), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.data) return err.response.data;
      else return { status: 0, error: err };
    });
};

export const getPublicShops = () => {
  return axios
    .get(PUBLIC_SHOPS(), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.data) return err.response.data;
      else return { status: 0, error: err };
    });
};

export const getCurrencies = () => {
  return axios
    .get(CURRENCIES(), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.data) return { msg: err?.response, error: true };
      else return { status: err?.response.status, error: err };
    });
};

export const getOrder = (id) => {
  return axios
    .get(ORDER(id), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.data) return { msg: err?.response, error: true };
      else return { status: 0, error: err };
    });
};

export const getInvoices = (shop, perPage, page, status, currency, reference, startDateString, endDateString) => {
  return axios
    .get(INVOICES_PER_PAGE(shop, perPage, page, status || "", currency || "", reference || "", startDateString || "", endDateString || ""), {
      withCredentials: true,
    })
    .then((res) => {
      return res.data;
    })
    .catch((err) => console.log(err));
};

export const getWithdrawals = (shop, perPage, page, status, currency, reference, startDateString, endDateString) => {
  return axios
    .get(WITHDRAWALS_PER_PAGE(shop, perPage, page, status || "", currency || "", reference || "", startDateString || "", endDateString || ""), {
      withCredentials: true,
    })
    .then((res) => {
      return res.data;
    })
    .catch((err) => console.log(err));
};

export const getStatistics = (endpoint) => {
  return axios
    .get(ORDERS(endpoint), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => console.log(err));
};

export const getSessions = (endpoint) => {
  return axios
    .get(SESSIONS(), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => console.log(err));
};

//posts

export const generatePayment = (id, data) => {
  return axios
    .post(GENERATE_PAYMENT(id), data, { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.status === 403) return { error: true, msg: "Authorization failed" };
      else if (err?.response?.data) return { error: true, msg: err?.response?.data };
      else return err;
    });
};

export const generateInvoice = (id, data) => {
  return axios
    .post(GENERATE_INVOICE(id), data, { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.status === 403) return { error: true, msg: "Authorization failed" };
      else if (err?.response?.data) return { error: true, msg: err?.response?.data };
      else return err;
    });
};

export const generateToken = () => {
  return axios
    .post(GENERATE_TOKEN(), {}, { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      if (err?.response?.status === 403) return { error: true, msg: "Authorization failed" };
      else if (err?.response?.data) return { error: true, msg: err?.response?.data };
      else return err;
    });
};

export const getOrderInstance = (id) => {
  return axios
    .get(ORDER_INSTANCE(id), { withCredentials: true })
    .then((res) => {
      return res.data;
    })
    .catch((err) => {
      // if (err?.response?.data) return err.response;
      if (err?.response?.data) return { msg: err?.response, error: true };
      // if (err?.response?.status === 403) return { error: true, msg: "Authorization failed" };
      // else if (err?.response?.data) return { error: true, msg: err?.response?.data };
      else return err;
    });
};

export const createWithPass = (data) => {
  return axios
    .post(CREATE_WITH_PASSWORD(), data, { withCredentials: true })
    .then((res) => {
      return res;
    })
    .catch((err) => {
      if (err?.response?.status === 403) return { error: true, msg: "Authorization failed" };
      else if (err?.response?.data?.name) return { error: true, msg: err?.response?.data?.name[0] };
      else return err;
    });
};

export const updateWithPassShop = (data) => {
  return axios
    .post(UPDATE_WITH_PASSWORD_SHOP(data.id), data, { withCredentials: true })
    .then((res) => {
      return res;
    })
    .catch((err) => {
      if (err?.response?.status === 403) return { error: true, msg: "Authorization failed" };
      else if (err?.response?.data) return { error: true, msg: err?.response?.data };
      else return err;
    });
};

export const updateWithPass = (data) => {
  return axios
    .post(UPDATE_WITH_PASSWORD(), data, { withCredentials: true })
    .then((res) => {
      return res;
    })
    .catch((err) => {
      if (err?.response?.status === 403) return { error: true, msg: "Authorization failed" };
      else if (err?.response?.data?.name) return { error: true, msg: err?.response?.data?.name[0] };
      else return err;
    });
};
export const withdrawals = (data) => {
  return axios
    .post(WITHDRAWALS(data), data, { withCredentials: true })
    .then((res) => {
      return res;
    })
    .catch((err) => {
      console.log("catch", Object.entries(err.response?.data)[0]);
      if (err?.response?.status === 403) return { error: true, msg: "Authorization failed" };
      else if (err?.response?.data) return { error: true, msg: Object.entries(err.response?.data)[0] };
      else return err;
    });
};
