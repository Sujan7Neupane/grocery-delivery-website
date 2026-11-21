"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import dynamic from "next/dynamic";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { getSocket } from "@/lib/socket";
import Container from "@/app/(frontend)/components/Container";
import OrderChat from "@/app/(frontend)/components/chatUI/OrderChat";
import type { ILocation } from "@/app/(frontend)/components/DeliveryServiceDashboard";
import Link from "next/link";

const LiveMap = dynamic(() => import("@/app/(frontend)/components/LiveMap"), {
  ssr: false,
});

const TrackOrderPage = () => {
  const { id } = useParams<{ id: string }>();
  // console.log(id);

  const [userLocation, setUserLocation] = useState<ILocation>();
  const [deliveryLocation, setDeliveryLocation] = useState<ILocation>();
  const [customerId, setCustomerId] = useState("");
  const [loading, setLoading] = useState(true);
  // console.log(customerId);

  const customerSuggestions = [
    "How can I track my order?",
    "How do I cancel an order?",
    "What payment methods are available?",
    "How long does delivery take?",
  ];

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);

        const response = await axios.get(`/api/user/order/${id}`);
        const order = response.data.order;

        setUserLocation({
          latitude: order.shippingAddress.latitude,
          longitude: order.shippingAddress.longitude,
        });

        setCustomerId(String(order.user));
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => {
      socket.emit("chat-connection", id);
    };

    const onLocation = (location: ILocation) => {
      setDeliveryLocation(location);
    };

    socket.on("connect", onConnect);
    socket.on("delivery-location", onLocation);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("delivery-location", onLocation);
    };
  }, [id]);

  return (
    <Container>
      <Link
        href="/user/my-orders"
        className="flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-orange-600 mb-4"
      >
        <ArrowLeft size={18} />
        Back
      </Link>
      <h1 className="text-2xl font-bold">Track Your Order</h1>

      {loading ? (
        <div className="mt-6 flex h-88 items-center justify-center rounded-xl border bg-white">
          <LoaderCircle className="animate-spin text-orange-600" size={32} />
        </div>
      ) : userLocation && deliveryLocation ? (
        <LiveMap
          userLocation={userLocation}
          deliveryPersonLocation={deliveryLocation}
        />
      ) : (
        <div className="mt-6 flex h-88 flex-col items-center justify-center gap-3 rounded-xl border bg-white">
          <LoaderCircle className="animate-spin text-orange-600" size={32} />
          <p className="text-sm text-gray-500">
            Waiting for delivery partner's location...
          </p>
        </div>
      )}

      <OrderChat
        orderId={id}
        currentUserId={customerId}
        title="Chat with delivery partner"
        otherPersonLabel="Delivery partner"
        aiRole="USER"
        aiSuggestions={customerSuggestions}
      />
    </Container>
  );
};

export default TrackOrderPage;
