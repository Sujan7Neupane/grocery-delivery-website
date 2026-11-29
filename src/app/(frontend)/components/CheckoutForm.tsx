"use client";

import { useDispatch, useSelector } from "react-redux";
import { CartItem, setShippingAddress } from "../../../redux/slices/cartSlice";
import { RootState } from "../../../redux/store";
import { useEffect, useState } from "react";
import LocationViewer from "./LocationViewerWrapper";
import { Loader2 } from "lucide-react";

type CheckoutFormProps = {
  cartData: CartItem[];
  position: [number, number] | null;
  setPosition: (position: [number, number] | null) => void;
  onSubmit: () => void;
};

const CheckoutForm = ({
  cartData,
  setPosition,
  position,
  onSubmit,
}: CheckoutFormProps) => {
  const dispatch = useDispatch();
  // console.log(cartData);
  const { userData } = useSelector((state: RootState) => state.user);
  // console.log(userData);
  // console.log(userData?.mobileNum);

  const { shippingAddress } = useSelector((state: RootState) => state.cart);
  // console.log("Shipping Address: ", shippingAddress);

  //   location longitude and latitude
  // const [position, setPosition] = useState<[number, number] | null>(null);

  // console.log(position);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    //to access location or camera
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // console.log(position);
          const { latitude, longitude } = position.coords;
          setPosition([latitude, longitude]);
        },
        (error) => {
          console.log("Loaction error:", error);
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 },
      );
    }
  }, []);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!position) {
      alert("Please select your delivery location on the map.");
      return;
    }

    onSubmit();
  };

  const handleSearchQuery = async () => {
    if (!searchQuery.trim()) return;

    setSearchLoading(true);

    try {
      const { OpenStreetMapProvider } = await import("leaflet-geosearch");
      const provider = new OpenStreetMapProvider();
      const results = await provider.search({ query: searchQuery });

      if (results.length > 0) {
        setPosition([results[0].y, results[0].x]);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSearchLoading(false);
    }
  };

  return (
    <>
      <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Delivery Address
        </h2>

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          required
          value={shippingAddress.fullname || userData?.name?.toString() || ""}
          onChange={(e) =>
            dispatch(
              setShippingAddress({
                fullname: e.target.value,
              }),
            )
          }
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
        />
        <input
          type="tel"
          name="phone"
          value={
            userData?.mobileNum?.toString() ??
            shippingAddress.mobileNum?.toString() ??
            ""
          }
          onChange={(e) =>
            dispatch(
              setShippingAddress({
                mobileNum: e.target.value,
              }),
            )
          }
          placeholder="Phone Number"
          required
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
        />

        <textarea
          name="address"
          placeholder="Full Address"
          rows={3}
          required
          value={shippingAddress?.address ?? ""}
          onChange={(e) =>
            dispatch(
              setShippingAddress({
                ...shippingAddress,
                address: e.target.value,
              }),
            )
          }
          className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="text"
            name="city"
            placeholder="City"
            value={shippingAddress?.city ?? ""}
            onChange={(e) =>
              dispatch(
                setShippingAddress({
                  ...shippingAddress,
                  city: e.target.value,
                }),
              )
            }
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          />

          <input
            type="text"
            name="state"
            placeholder="State"
            value={shippingAddress?.state ?? ""}
            onChange={(e) =>
              dispatch(
                setShippingAddress({
                  ...shippingAddress,
                  state: e.target.value,
                }),
              )
            }
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          />

          <input
            type="text"
            name="postalCode"
            placeholder="Postal Code"
            value={shippingAddress?.postalCode ?? ""}
            onChange={(e) =>
              dispatch(
                setShippingAddress({
                  ...shippingAddress,
                  postalCode: e.target.value,
                }),
              )
            }
            required
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex gap-2 mt-3">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="text"
            placeholder="Search ciy or area..."
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-orange-500"
          />
          <button
            type="button"
            onClick={handleSearchQuery}
            disabled={searchLoading}
            className="bg-orange-600 text-white px-5 rounded-lg hover:bg-orange-700 transition-all font-medium cursor-pointer"
          >
            {searchLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              "Search"
            )}
          </button>
        </div>
      </form>

      <div className="mt-6 h-82.5 w-full overflow-hidden rounded-xl border">
        <LocationViewer position={position} onPositionChange={setPosition} />
      </div>
    </>
  );
};

export default CheckoutForm;
