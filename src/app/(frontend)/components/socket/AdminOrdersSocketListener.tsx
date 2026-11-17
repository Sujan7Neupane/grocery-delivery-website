"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";

const AdminOrdersSocketListener = () => {
  const router = useRouter();
  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL!);

    socket.on("connect", () => console.log("Connected:", socket.id));
    socket.on("connect_error", (e) =>
      console.error("Socket error:", e.message),
    );
    socket.on("new-order", () => router.refresh());

    return () => {
      socket.off("new-order");
      socket.disconnect();
    };
  }, [router]);

  return null;
};

export default AdminOrdersSocketListener;
