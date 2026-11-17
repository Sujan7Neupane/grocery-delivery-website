"use client";

import { useEffect, useState } from "react";
import Container from "./Container";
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

const DeliveryServiceDashboard = () => {
  const [assignments, setAssignments] = useState<DeliveryAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await fetch("/api/delivery/fetch-assignments");
        // console.log(response);

        if (!response.ok) {
          throw new Error("Failed to fetch assignments");
        }

        const data = await response.json();
        // console.log(data);

        setAssignments(data);
      } catch (error) {
        console.error("Error fetching assignments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  if (loading) {
    return <div>Loading assignments...</div>;
  }

  return (
    <div>
      <Container>
        <h1 className="text-2xl font-bold">Delivery Dashboard</h1>

        {assignments.length === 0 ? (
          <p>No delivery assignments available.</p>
        ) : (
          <div className="mt-5 flex flex-col gap-4">
            {assignments.map((assignment) => (
              <DeliveryServiceDashboardCard
                key={assignment._id}
                assignment={assignment}
              />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
};

export default DeliveryServiceDashboard;
