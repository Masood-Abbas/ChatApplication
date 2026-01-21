import { io } from "socket.io-client";

export const ConnectWB = () => {
  return io(import.meta.env.VITE_SERVER_URL);
};
