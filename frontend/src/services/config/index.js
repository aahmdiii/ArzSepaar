const configuration = () => {
  if (process.env.NODE_ENV === 'production') {
    return process.env.REACT_APP_API_URL_PRODUCT;
  }
  return process.env.REACT_APP_API_URL_DEVELOP;
};

export default configuration;
