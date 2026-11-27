import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useSelector } from "react-redux";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
    const serverUrl = apiBase.replace(/\/api\/?$/, "");

    const newSocket = io(serverUrl, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });

    setSocket(newSocket);

    newSocket.on("connect", () => {
      console.log("⚡ Connected to WebSocket server:", newSocket.id);

      if (user?.role === "restaurant" && user?.restaurantId) {
        newSocket.emit("join:restaurant", user.restaurantId);
      } else if (user?._id) {
        newSocket.emit("join:customer", user._id);
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user?.restaurantId, user?._id, user?.role]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
export default SocketContext;
