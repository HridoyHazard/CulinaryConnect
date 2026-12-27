import React from "react";
import { Provider } from "react-redux";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { StyledEngineProvider } from "@mui/material/styles";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import store from "./store";
import theme from "./theme";
import Layout from "./routes/Layout";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";
import ConfirmProvider from "./components/ConfirmDialog/ConfirmDialog";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";

const App = () => (
  <StyledEngineProvider injectFirst>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <ConfirmProvider>
          <Provider store={store}>
            <ScrollToTop />
            <ToastContainer
              autoClose={3500}
              position="bottom-right"
              closeOnClick
              pauseOnFocusLoss={false}
              newestOnTop
            />
            <Layout />
          </Provider>
        </ConfirmProvider>
      </ErrorBoundary>
    </ThemeProvider>
  </StyledEngineProvider>
);

export default App;
