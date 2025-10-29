import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { ConfigProvider, App as AntdApp } from "antd";
import store from "./appRedux/store"; // ✅ your Redux store
import NotificationProvider from "./components/NotificationProvider";
import App from "./App";
import "antd/dist/reset.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <ConfigProvider>
        <AntdApp>
          <NotificationProvider>
            <App />
          </NotificationProvider>
        </AntdApp>
      </ConfigProvider>
    </Provider>
  </React.StrictMode>
);
