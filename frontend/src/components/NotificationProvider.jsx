import React, { createContext, useContext } from "react";
import { App as AntdApp, notification, message } from "antd";

// Create a global notification context
const NotificationContext = createContext(null);

// Hook for easy access
export const useNotifier = () => useContext(NotificationContext);

// Provider component
const NotificationProvider = ({ children }) => {
  const { notification: appNotification, message: appMessage } = AntdApp.useApp();

  // Unified functions for notification + message
  const notify = {
    success: (title, desc) =>
      appNotification.success({
        message: title,
        description: desc,
        placement: "topRight",
      }),
    error: (title, desc) =>
      appNotification.error({
        message: title,
        description: desc,
        placement: "topRight",
      }),
    info: (title, desc) =>
      appNotification.info({
        message: title,
        description: desc,
        placement: "topRight",
      }),
    warning: (title, desc) =>
      appNotification.warning({
        message: title,
        description: desc,
        placement: "topRight",
      }),
    messageSuccess: (msg) => appMessage.success(msg),
    messageError: (msg) => appMessage.error(msg),
    messageInfo: (msg) => appMessage.info(msg),
  };

  return (
    <NotificationContext.Provider value={notify}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationProvider;
