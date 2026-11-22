"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSocket } from "../../../../lib/socket";

const OrderAssignedListener = ({ userId }: { userId: string }) => {
  const router = useRouter();

  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => socket.emit("identity", userId);
    const onOrderAssigned = () => router.refresh();

    socket.on("connect", onConnect);
    socket.on("order-assigned", onOrderAssigned);
    if (socket.connected) onConnect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("order-assigned", onOrderAssigned);
    };
  }, [userId, router]);

  return null;
};

export default OrderAssignedListener;
