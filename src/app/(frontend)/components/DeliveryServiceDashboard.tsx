"use client";

import { useCallback, useEffect, useState } from "react";
import Container from "./Container";
import { getSocket } from "../../../lib/socket";
import axios from "axios";
import DeliveryServiceDashboardCard from "./DeliveryServiceDashboardCard";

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

const DeliveryServiceDashboard = ({ userId }: { userId: string }) => {
  const [assignments, setAssignments] = useState<DeliveryAssignment[]>([]);
  const [loading, setLoading] = useState(true);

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

  const activeAssignment = assignments.find(
    (a) => a.assignmentStatus === "assigned",
  );

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  // live updates
  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => {
      console.log("Socket connected:", socket.id);
      socket.emit("identity", userId);
    };
    const onError = (e: Error) =>
      console.log("Socket connection error:", e.message);

    socket.on("connect", onConnect);
    socket.on("connect_error", onError);
    socket.on("new-assignment", fetchAssignments);

    if (socket.connected) onConnect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onError);
      socket.off("new-assignment", fetchAssignments);
    };
  }, [fetchAssignments, userId]);

  if (loading) {
    return <div>Loading assignments...</div>;
  }

  return (
    <div>
      <Container>
        <h1 className="text-2xl font-bold">
          {activeAssignment ? "Your Current Delivery" : "Delivery Dashboard"}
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
                onAccepted={fetchAssignments}
              />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
};

export default DeliveryServiceDashboard;
