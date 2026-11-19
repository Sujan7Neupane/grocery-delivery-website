"use client";

import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ILocation } from "./DeliveryServiceDashboard";

interface ILiveMapProps {
  userLocation: ILocation;
  deliveryPersonLocation: ILocation;
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const calculateDistance = (from: ILocation, to: ILocation) => {
  const earthRadiusKm = 6371;
  const latDiff = toRadians(to.latitude - from.latitude);
  const lonDiff = toRadians(to.longitude - from.longitude);

  const a =
    Math.sin(latDiff / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(lonDiff / 2) ** 2;

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const createDropIcon = (imageUrl: string, color: string) =>
  L.divIcon({
    className: "",
    iconSize: [40, 40],
    iconAnchor: [20, 48],
    html: `
      <div style="
        width: 30px;
        height: 30px;
        background: ${color};
        border: 2px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <img
          src="${imageUrl}"
          style="width: 20px; height: 20px; transform: rotate(45deg);"
        />
      </div>
    `,
  });

const deliveryIcon = createDropIcon("/icons/delivery.png", "#ea580c");
const userIcon = createDropIcon("/icons/house.png", "#2563eb");

const LiveMap = ({ deliveryPersonLocation, userLocation }: ILiveMapProps) => {
  const distance = calculateDistance(deliveryPersonLocation, userLocation);

  const deliveryPosition: [number, number] = [
    deliveryPersonLocation.latitude,
    deliveryPersonLocation.longitude,
  ];
  const userPosition: [number, number] = [
    userLocation.latitude,
    userLocation.longitude,
  ];

  const distanceText =
    distance < 1
      ? `${Math.round(distance * 1000)} m`
      : `${distance.toFixed(2)} km`;

  return (
    <div className="mt-6 overflow-hidden rounded-xl border bg-white">
      <div className="flex items-center justify-between p-4">
        <div>
          <h2 className="font-bold text-gray-800">Live Tracking</h2>
          <p className="text-sm text-gray-500">Delivery person to receiver</p>
        </div>

        <div className="text-right">
          <p className="text-xl font-bold text-orange-600">{distanceText}</p>
          <p className="text-xs text-gray-500">Distance away</p>
        </div>
      </div>

      <MapContainer
        center={deliveryPosition}
        zoom={14}
        className="h-87.5 w-full"
        scrollWheelZoom
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={deliveryPosition} icon={deliveryIcon} />
        <Marker position={userPosition} icon={userIcon} />
        <Polyline
          positions={[deliveryPosition, userPosition]}
          pathOptions={{ color: "#2563eb", weight: 4 }}
        />
      </MapContainer>
    </div>
  );
};

export default LiveMap;
