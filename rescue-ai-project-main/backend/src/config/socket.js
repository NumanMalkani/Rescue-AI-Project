let ioInstance = null;

export const setSocketIO = (io) => {
  ioInstance = io;
};

export const getSocketIO = () => ioInstance;

// Alias for new controllers
export const getIO = () => ioInstance;
