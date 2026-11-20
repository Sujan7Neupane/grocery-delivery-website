"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Container from "./Container";
import { getSocket } from "../../../lib/socket";
import axios from "axios";
import DeliveryServiceDashboardCard from "./DeliveryServiceDashboardCard";

import { useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import { LoaderCircle } from "lucide-react";

import dynamic from "next/dynamic";
import DeliveryPersonChat from "./chatUI/DeliveryPersonChat";
const LiveMap = dynamic(() => import("./LiveMap"), { ssr: false });

export interface DeliveryAssignment {
  _id: string;
  orderId: {
    _id: string;
    totalAmount: number;
    shippingAddress: {
      fullname: string;
      fullAddress: string;
      city: string;
      mobileNum: string;
    };
  };
  notifiedDeliveryPersons: string[];
  assignedTo: string | null;
  assignmentStatus: "broadcasted" | "assigned" | "completed";
  acceptedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ILocation {
  latitude: number;
  longitude: number;
}

const DeliveryServiceDashboard = () => {
  const { userData } = useSelector((state: RootState) => state.user);
  // console.log(userData);

  const [assignments, setAssignments] = useState<DeliveryAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentOrder, setCurrentOrder] = useState<DeliveryAssignment | null>(
    null,
  );

  // console.log("currentOrder", currentOrder);

  const [userLocation, setUserLocation] = useState<ILocation>();
  console.log("userLocation:", userLocation);

  const [deliveryPersonLocaton, setDeliveryPersonLocation] =
    useState<ILocation>();
  console.log("deliveryPersonLocation:", deliveryPersonLocaton);

  const fetchAssignments = useCallback(async () => {
    try {
      const response = await axios.get("/api/delivery/fetch-assignments");
      // console.log(response.data);

      setAssignments(response.data);
    } catch (error) {
      console.error("Error fetching assignments:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCurrentActiveOrder = useCallback(async () => {
    try {
      const response = await axios.get("/api/delivery/current-order");

      console.log("current orders:", response.data);

      if (response.data.order) {
        setCurrentOrder(response.data.order);

        const address = response.data.order.shippingAddress;

        setUserLocation({
          latitude: address.latitude,
          longitude: address.longitude,
        });
      }
    } catch (error) {
      console.error("Error fetching current order:", error);
      setCurrentOrder(null);
      setUserLocation(undefined);
    }
  }, []);

  useEffect(() => {
    if (!userData?._id) {
      setLoading(false);
      return;
    }

    fetchAssignments();
    fetchCurrentActiveOrder();

    let socket: ReturnType<typeof getSocket> | undefined;
    let watchId: number | undefined;

    const onConnect = () => socket?.emit("identity", userData?._id);
    const onError = (e: Error) => console.log("Socket error:", e.message);

    const onNewAssignment = () => {
      fetchAssignments();
      fetchCurrentActiveOrder();
    };

    try {
      socket = getSocket();
      socket.on("connect", onConnect);
      socket.on("connect_error", onError);
      socket.on("new-assignment", onNewAssignment);
      if (socket.connected) onConnect();
    } catch (e) {
      console.error("Socket init failed:", e);
    }

    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        ({ coords: { latitude, longitude } }) => {
          setDeliveryPersonLocation({ latitude, longitude });
        },
        (err) => console.error("Geolocation error:", err.message),
        { enableHighAccuracy: true },
      );
    }

    return () => {
      socket?.off("connect", onConnect);
      socket?.off("connect_error", onError);
      socket?.off("new-assignment", onNewAssignment);
      if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
    };
  }, [userData?._id, fetchAssignments, fetchCurrentActiveOrder]);

  useEffect(() => {
    if (!currentOrder?._id || !deliveryPersonLocaton || !userData?._id) return;

    getSocket().emit("update-location", {
      userId: userData._id,
      orderId: currentOrder._id,
      latitude: deliveryPersonLocaton.latitude,
      longitude: deliveryPersonLocaton.longitude,
    });
  }, [currentOrder?._id, deliveryPersonLocaton, userData?._id]);

  const activeAssignment = currentOrder;
  // console.log(activeAssignment);

  if (loading) {
    return <div>Loading assignments...</div>;
  }

  return (
    <div>
      <Container>
        <h1 className="text-2xl font-bold">
          {currentOrder && userLocation
            ? "Your Current Delivery"
            : "Delivery Dashboard"}
        </h1>

        {assignments.length === 0 ? (
          <p className="mt-5 text-gray-500">
            No delivery assignments available.
          </p>
        ) : (
          <>
            <div className="mt-5 flex flex-col gap-4">
              {assignments.map((assignment) => (
                <DeliveryServiceDashboardCard
                  key={assignment._id}
                  assignment={assignment}
                  onAccepted={fetchAssignments}
                />
              ))}
            </div>
            {userLocation && deliveryPersonLocaton ? (
              <>
                <LiveMap
                  userLocation={userLocation}
                  deliveryPersonLocation={deliveryPersonLocaton}
                />

                {currentOrder && userData?._id && (
                  <DeliveryPersonChat
                    orderId={currentOrder._id}
                    deliveryPersonId={userData._id}
                  />
                )}
              </>
            ) : (
              <div className="mt-6 flex h-87.5 flex-col items-center justify-center gap-3 rounded-xl border bg-white">
                <LoaderCircle
                  className="animate-spin text-orange-600"
                  size={32}
                />
                <p className="text-sm text-gray-500">Loading live map...</p>
              </div>
            )}
          </>
        )}
      </Container>
    </div>
  );
};

export default DeliveryServiceDashboard;
