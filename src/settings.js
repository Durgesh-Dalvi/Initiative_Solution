// src/settings.js
// const settings = {
//   showProviderLogin: true
// };
//Added by parth to check login provider
const settings = {
  // showProviderLogin:process.env.REACT_APP_SHOW_PROVIDER_LOGIN === "true" ? true : false,
    showProviderLogin: window.runtimeConfig.REACT_APP_SHOW_PROVIDER_LOGIN === true,
};
// End of Added by parth to check login provider

export default settings;
