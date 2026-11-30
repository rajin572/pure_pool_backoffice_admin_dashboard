import { ReactNode, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { SocketContext } from "./socket-context";
import { decodedToken } from "../utils/jwt";
import { getSocketUrl } from "../helpers/config/socket-config";
import { messagesApi } from "../redux/features/messages/messagesApi";
import { notificationsApi } from "../redux/features/notifications/notificationsApi";
import { tagTypes } from "../redux/tagTypes";

interface OfficeAlertPayload {
  kind: string;
  title: string;
  body: string;
  resourceType: string;
  resourceId: string;
}

interface NotificationPayload {
  title: string;
  body: string;
}

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [token, setToken] = useState<string | undefined>();
  const dispatch = useDispatch();

  // Track token change — this picks up token after login
  useEffect(() => {
    const interval = setInterval(() => {
      const currentToken = Cookies.get("pure_pool_backoffice_admin_accessToken");
      setToken((prevToken) =>
        prevToken !== currentToken ? currentToken : prevToken
      );
    }, 1000); // check every 1s — adjust if needed

    return () => clearInterval(interval);
  }, []);

  // Create socket when token is set and valid
  useEffect(() => {
    if (!token) return;

    const user = decodedToken(token);
    if (!user) {
      Cookies.remove("pure_pool_backoffice_admin_accessToken");
      toast.error("Invalid token. Please log in again.");
      return;
    }

    const socketInstance = io(getSocketUrl(), {
      autoConnect: true,
      withCredentials: true,
      transports: ["websocket"],
      auth: { token },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketInstance.on("connect", () =>
      console.log("Connected to socket server")
    );
    socketInstance.on("disconnect", () =>
      console.error("Disconnected from socket server")
    );
    socketInstance.on("connect_error", (error) =>
      console.error(`Connection error: ${error.message}`)
    );

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [token]);

  useEffect(() => {
    if (!socket) return;

    const invalidateMessages = () => dispatch(messagesApi.util.invalidateTags([tagTypes.messages]));
    const onOfficeAlert = (payload: OfficeAlertPayload) => toast.info(payload.title, { description: payload.body });
    const onNotification = (payload: NotificationPayload) => {
      toast.info(payload.title, { description: payload.body });
      dispatch(notificationsApi.util.invalidateTags([tagTypes.notifications]));
    };

    socket.on("message:new", invalidateMessages);
    socket.on("conversation:read", invalidateMessages);
    socket.on("office:alert", onOfficeAlert);
    socket.on("notification:new", onNotification);

    return () => {
      socket.off("message:new", invalidateMessages);
      socket.off("conversation:read", invalidateMessages);
      socket.off("office:alert", onOfficeAlert);
      socket.off("notification:new", onNotification);
    };
  }, [socket, dispatch]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
