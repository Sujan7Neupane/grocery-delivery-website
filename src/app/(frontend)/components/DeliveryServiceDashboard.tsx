"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import { LoaderCircle } from "lucide-react";
import Container from "./Container";
import Button from "./ui/Button";
import DeliveryServiceDashboardCard from "./DeliveryServiceDashboardCard";
import DeliveryPersonChat from "./chatUI/DeliveryPersonChat";
import { getSocket } from "../../../lib/socket";
import { RootState } from "../../../redux/store";
import { getErrorMessage } from "../../../lib/getApiError";

const LiveMap = dynamic(() => import("./LiveMap"), { ssr: false });

export interface DeliveryAssignment {
  _id: string;
  notifiedDeliveryPersons: string[];
  assignedTo: string | null;
  assignmentStatus: "broadcasted" | "assigned" | "completed";
  acceptedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CurrentOrder {
  _id: string;
  cartItems: unknown[];
  totalAmount: number;
  orderStatus: string;
  paymentMethod: "cod" | "esewa";
  paymentStatus: string;
  shippingAddress: {
    fullname: string;
    fullAddress: string;
    city: string;
    mobileNum: string;
    latitude: number;
    longitude: number;
  };
  verifyOtp: boolean;
}

export interface ILocation {
  latitude: number;
  longitude: number;
}

const DeliveryServiceDashboard = () => {
  const { userData } = useSelector((state: RootState) => state.user);

  const [assignments, setAssignments] = useState<DeliveryAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentOrder, setCurrentOrder] = useState<CurrentOrder | null>(null);

  const [userLocation, setUserLocation] = useState<ILocation>();
  const [deliveryPersonLocation, setDeliveryPersonLocation] =
    useState<ILocation>();

  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState("");

  const fetchAssignments = useCallback(async () => {
    try {
      const response = await axios.get("/api/delivery/fetch-assignments");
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
      const order = response.data.order;

      if (order) {
        setCurrentOrder(order);
        setUserLocation({
          latitude: order.shippingAddress.latitude,
          longitude: order.shippingAddress.longitude,
        });
      } else {
        setCurrentOrder(null);
        setUserLocation(undefined);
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

    const onConnect = () => socket?.emit("identity", userData._id);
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
    if (!currentOrder?._id || !deliveryPersonLocation || !userData?._id) return;

    getSocket().emit("update-location", {
      userId: userData._id,
      orderId: currentOrder._id,
      latitude: deliveryPersonLocation.latitude,
      longitude: deliveryPersonLocation.longitude,
    });
  }, [currentOrder?._id, deliveryPersonLocation, userData?._id]);

  const handleAccepted = () => {
    fetchAssignments();
    fetchCurrentActiveOrder();
  };

  const sendOtp = async () => {
    try {
      const response = await axios.post("/api/delivery/otp/send", {
        orderId: currentOrder?._id,
      });

      toast.success(response.data.message);
      setShowOtpInput(true);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const verifyOtp = async () => {
    if (otp.trim().length !== 4) {
      toast.error("Enter the 4-digit OTP");
      return;
    }

    try {
      const response = await axios.post("/api/delivery/otp/verify", {
        orderId: currentOrder?._id,
        otp,
      });

      toast.success(response.data.message);

      setShowOtpInput(false);
      setOtp("");
      fetchCurrentActiveOrder();
      fetchAssignments();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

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
          <div className="mt-5 flex flex-col gap-4">
            {assignments.map((assignment) => (
              <DeliveryServiceDashboardCard
                key={assignment._id}
                assignment={assignment}
                onAccepted={handleAccepted}
              />
            ))}
          </div>
        )}

        {currentOrder &&
          (userLocation && deliveryPersonLocation ? (
            <>
              <LiveMap
                userLocation={userLocation}
                deliveryPersonLocation={deliveryPersonLocation}
              />

              {userData?._id && (
                <DeliveryPersonChat
                  orderId={currentOrder._id}
                  deliveryPersonId={String(userData._id)}
                />
              )}

              <div className="mt-6 rounded-xl border bg-white p-6 shadow">
                {!currentOrder.verifyOtp && !showOtpInput && (
                  <Button
                    onClick={sendOtp}
                    className="w-full cursor-pointer rounded-lg bg-orange-500 py-3 text-white hover:bg-orange-400"
                  >
                    Mark as delivered
                  </Button>
                )}

                {showOtpInput && !currentOrder.verifyOtp && (
                  <div className="flex gap-2">
                    <input
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      maxLength={4}
                      placeholder="Enter 4-digit OTP"
                      className="flex-1 rounded-lg border px-4 py-2 outline-none focus:border-orange-500"
                    />
                    <Button
                      onClick={verifyOtp}
                      className="rounded-lg bg-green-600 px-4 text-white hover:bg-orange-700 cursor-pointer"
                    >
                      Verify
                    </Button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="mt-6 flex h-87.5 flex-col items-center justify-center gap-3 rounded-xl border bg-white">
              <LoaderCircle
                className="animate-spin text-orange-600"
                size={32}
              />
              <p className="text-sm text-gray-500">Loading live map...</p>
            </div>
          ))}
      </Container>
    </div>
  );
};

export default DeliveryServiceDashboard;
