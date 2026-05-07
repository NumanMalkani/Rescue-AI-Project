import { useEffect, useRef } from "react";
import { socket } from "../socket/socket.js";
import { useAuth } from "../context/AuthContext.jsx";

export const useSocket = (handlers = {}) => {
  const { token } = useAuth();
  const handlersRef = useRef(handlers);

  // store handlers only once
  useEffect(() => {
    handlersRef.current = handlers;
  }, []);

  useEffect(() => {
    if (!token) return;

    if (!socket.connected) {
      socket.auth = { token };
      socket.connect();
      console.log("Socket connected");
    }

    const entries = Object.entries(handlersRef.current);

    entries.forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      entries.forEach(([event, handler]) => {
        socket.off(event, handler);
      });
    };
  }, [token]);
};