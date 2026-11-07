"use client";

import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import type { LeafletEvent } from "leaflet";
import axios from "axios";
import { setShippingAddress } from "../../../redux/slices/cartSlice";
import { useDispatch } from "react-redux";
import { LocateFixed } from "lucide-react";

const pinIcon = L.icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/128/149/149059.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

type LocationViewerProps = {
  position: [number, number] | null;
  onPositionChange: (position: [number, number]) => void;
};

const DraggableMarker = ({
  position,
  onPositionChange,
}: LocationViewerProps) => {
  const dispatch = useDispatch();
  const map = useMap();

  //   to change the long lat of the location after dragging pin
  useEffect(() => {
    map.setView(position!, 15, { animate: true });
  }, [position, map]);

  // reverse - giving long lat and getting address - nominatim website
  useEffect(() => {
    const fetchAddress = async () => {
      if (!position) return;
      try {
        const response = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?lat=${position[0]}&lon=${position[1]}&format=json`,
        );
        const address = response.data.address;

        // dispatch to cartSlice
        dispatch(
          setShippingAddress({
            fullname: address.fullname,
            address: [address.road, address.suburb || address.neighbourhood]
              .filter(Boolean)
              .join(", "),
            city: address.city || address.town || address.village || "",
            state: address.state || "",
            postalCode: address.postcode || "",
          }),
        );
      } catch (error) {
        console.log(error);
      }
    };
    fetchAddress();
  }, [position, dispatch]);

  return (
    <Marker
      position={position!}
      icon={pinIcon}
      draggable={true}
      eventHandlers={{
        dragend: (e: LeafletEvent) => {
          const marker = e.target as L.Marker;
          const { lat, lng } = marker.getLatLng();

          onPositionChange([lat, lng]);
        },
      }}
    />
  );
};

const LocationViewer = ({
  position,
  onPositionChange,
}: LocationViewerProps) => {
  if (!position) {
    return <p>Waiting for location...</p>;
  }

  //   bringing back to original location
  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // console.log(position);
          const { latitude, longitude } = position.coords;
          onPositionChange([latitude, longitude]);
        },
        (error) => {
          console.log("Loaction error:", error);
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
      );
    }
  };

  return (
    <>
      <div className="relative h-full w-full">
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <DraggableMarker
            position={position}
            onPositionChange={onPositionChange}
          />
        </MapContainer>

        <button
          type="button"
          onClick={handleCurrentLocation}
          className="absolute bottom-4 right-4 z-999 flex cursor-pointer items-center justify-center rounded-full bg-orange-600 p-3 text-white shadow-lg transition-all hover:bg-orange-700"
        >
          <LocateFixed size={22} />
        </button>
      </div>
    </>
  );
};

export default LocationViewer;
