"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  LoaderCircle,
  Wallet,
  PackageCheck,
  TrendingUp,
  Package,
  BarChart3,
  Bike,
  RefreshCw,
} from "lucide-react";

import Container from "./Container";
import Button from "./ui/Button";
import DeliveryServiceDashboardCard from "./DeliveryServiceDashboardCard";
import DeliveryPersonChat from "./chatUI/DeliveryPersonChat";
import DeliveryEarningsChart from "./chatUI/DeliveryEarningsChart";

import { getSocket } from "../../../lib/socket";
import { RootState } from "../../../redux/store";
import { getErrorMessage } from "../../../lib/getApiError";

interface EarningsData {
  date: string;
  day: string;
  deliveries: number;
  earnings: number;
}

const LiveMap = dynamic(() => import("./LiveMap"), { ssr: false });

export interface DeliveryAssignment {
  _id: string;
  orderId: CurrentOrder;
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

const DeliveryServiceDashboard = ({
  earningsData,
  todayEarnings,
  todayDeliveries,
  totalWeeklyEarnings,
  totalWeeklyDeliveries,
}: {
  earningsData: EarningsData[];
  todayEarnings: number;
  todayDeliveries: number;
  totalWeeklyEarnings: number;
  totalWeeklyDeliveries: number;
}) => {
  const { userData } = useSelector((state: RootState) => state.user);

  const [activeTab, setActiveTab] = useState<"stats" | "deliveries">("stats");

  const [assignments, setAssignments] = useState<DeliveryAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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

  const refreshDeliveries = async () => {
    setRefreshing(true);

    try {
      await Promise.all([fetchAssignments(), fetchCurrentActiveOrder()]);
    } finally {
      setRefreshing(false);
    }
  };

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

      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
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
    return (
      <div className="flex h-60 items-center justify-center">
        <LoaderCircle className="animate-spin text-orange-600" size={32} />
      </div>
    );
  }

  return (
    <div>
      <Container>
        <h1 className="mt-5 text-2xl font-bold">Delivery Dashboard</h1>

        {/* Dashboard Tabs */}
        <div className="mt-6 flex gap-2 rounded-xl bg-gray-100 p-1">
          <button
            onClick={() => setActiveTab("stats")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition cursor-pointer ${
              activeTab === "stats"
                ? "bg-white text-orange-600 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <BarChart3 size={18} />
            Statistics
          </button>

          <button
            onClick={() => setActiveTab("deliveries")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition cursor-pointer ${
              activeTab === "deliveries"
                ? "bg-white text-orange-600 shadow-sm"
                : "text-gray-500 hover:text-gray-900"
            }`}
          >
            <Bike size={18} />
            Active Deliveries
            {assignments.length > 0 && (
              <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-600">
                {assignments.length}
              </span>
            )}
          </button>
        </div>

        {/* Statistics Tab */}
        {activeTab === "stats" && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-orange-300 bg-orange-50 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">Today's Earnings</p>
                  <Wallet className="text-orange-500" size={22} />
                </div>
                <h2 className="mt-3 text-2xl font-bold text-gray-900">
                  Rs. {todayEarnings}
                </h2>
              </div>

              <div className="rounded-xl border border-orange-300 bg-orange-50 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">Today's Deliveries</p>
                  <PackageCheck className="text-green-600" size={22} />
                </div>
                <h2 className="mt-3 text-2xl font-bold text-gray-900">
                  {todayDeliveries}
                </h2>
              </div>

              <div className="rounded-xl border border-orange-300 bg-orange-50 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">Weekly Earnings</p>
                  <TrendingUp className="text-green-600" size={22} />
                </div>
                <h2 className="mt-3 text-2xl font-bold text-gray-900">
                  Rs. {totalWeeklyEarnings}
                </h2>
              </div>

              <div className="rounded-xl border border-orange-300 bg-orange-50 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">Weekly Deliveries</p>
                  <PackageCheck className="text-orange-500" size={22} />
                </div>
                <h2 className="mt-3 text-2xl font-bold text-gray-900">
                  {totalWeeklyDeliveries}
                </h2>
              </div>
            </div>

            <DeliveryEarningsChart data={earningsData} />
          </div>
        )}

        {/* Active Deliveries Tab */}
        {activeTab === "deliveries" && (
          <div className="mt-6">
            {assignments.length === 0 && !currentOrder ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100">
                  <Package className="text-orange-600" size={30} />
                </div>

                <h2 className="text-lg font-bold text-gray-900">
                  No Active Deliveries
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  Stay online to receive new delivery assignments. If you are
                  expecting an assignment, try refreshing the page.
                </p>

                <Button
                  onClick={refreshDeliveries}
                  disabled={refreshing}
                  className="mt-5 flex items-center gap-2 rounded-lg bg-orange-500 px-6 py-2.5 text-white hover:bg-orange-600"
                >
                  <RefreshCw
                    size={16}
                    className={refreshing ? "animate-spin" : ""}
                  />
                  {refreshing ? "Refreshing..." : "Refresh"}
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Available Assignments */}
                {assignments.length > 0 && (
                  <div className="flex flex-col gap-4">
                    {assignments.map((assignment) => (
                      <DeliveryServiceDashboardCard
                        key={assignment._id}
                        assignment={assignment}
                        onAccepted={handleAccepted}
                      />
                    ))}
                  </div>
                )}

                {/* Current Active Order */}
                {currentOrder && (
                  <>
                    {userLocation && deliveryPersonLocation ? (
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

                        <div className="rounded-xl border bg-white p-6 shadow">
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
                                className="cursor-pointer rounded-lg bg-green-600 px-4 text-white hover:bg-green-700"
                              >
                                Verify
                              </Button>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="flex h-87.5 flex-col items-center justify-center gap-3 rounded-xl border bg-white">
                        <LoaderCircle
                          className="animate-spin text-orange-600"
                          size={32}
                        />
                        <p className="text-sm text-gray-500">
                          Loading live map...
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </Container>
    </div>
  );
};

export default DeliveryServiceDashboard;
