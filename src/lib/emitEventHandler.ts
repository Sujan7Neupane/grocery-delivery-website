import axios from "axios";

const emitEventHandler = async (
  event: string,
  data: any,
  socketId?: string,
) => {
  try {
    await axios.post(`${process.env.SOCKET_SERVER_URL}/notify`, {
      socketId,
      event,
      data,
    });
  } catch (error) {
    console.log(error);
  }
};

export default emitEventHandler;
