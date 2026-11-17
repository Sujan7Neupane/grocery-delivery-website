"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";

const OrderStatusSocketListener = ({ userId }: { userId: string }) => {
  const router = useRouter();

  useEffect((): any => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      socket.emit("identity", userId);
    });

    socket.on("order-status-update", () => {
      router.refresh();
    });

    return () => socket.disconnect();
  }, [userId, router]);

  return null;
};

export default OrderStatusSocketListener;
