"use client";

import { useState } from "react";
import Button from "../ui/Button";
import axios from "axios";
import toast from "react-hot-toast";

interface Props {
  assignmentId: string;
  onAccepted?: () => void;
}

const AssignmentAcceptDecline = ({ assignmentId, onAccepted }: Props) => {
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    try {
      setLoading(true);

      const response = await axios.post(
        `/api/delivery/assignment/${assignmentId}/accept-assignments`,
      );

      toast.success(response.data.message);
      onAccepted?.();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full gap-3">
      <Button className="flex-1 cursor-pointer rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600">
        Reject
      </Button>

      <Button
        onClick={handleAccept}
        disabled={loading}
        className="flex-1 cursor-pointer rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? "Accepting..." : "Accept"}
      </Button>
    </div>
  );
};

export default AssignmentAcceptDecline;
