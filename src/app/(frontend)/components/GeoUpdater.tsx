"use client";

import { useEffect } from "react";
import { getSocket } from "../../../lib/socket";

const GeoUpdater = ({ userId }: { userId: string }) => {
  useEffect(() => {
    if (!userId) return;
    if (!navigator.geolocation) return;

    const socket = getSocket();

    socket.emit("identity", userId);

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        // console.log("Sending location:", userId, lat, lon);

        socket.emit("update-location", {
          userId,
          latitude: lat,
          longitude: lon,
        });
      },
      (err) => {
        console.error("Geolocation error:", err.message);
      },
      {
        enableHighAccuracy: true,
      },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [userId]);

  return null;
};

export default GeoUpdater;
