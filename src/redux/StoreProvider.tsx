"use client";

import React, { useEffect, useState } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, RootState, AppDispatch } from "./store";
import { setCartData } from "./slices/cartSlice";

const CartPersistence = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch<AppDispatch>();

  const cartData = useSelector((state: RootState) => state.cart.cartData);

  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("cart");

      if (savedCart) {
        dispatch(setCartData(JSON.parse(savedCart)));
      }
    } catch (error) {
      console.error("Error loading cart:", error);
      localStorage.removeItem("cart");
    }

    setIsLoaded(true);
  }, [dispatch]);

  // Save cart to localStorage
  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem("cart", JSON.stringify(cartData));
  }, [cartData, isLoaded]);

  if (!isLoaded) return null;

  return children;
};

const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <Provider store={store}>
      <CartPersistence>{children}</CartPersistence>
    </Provider>
  );
};

export default StoreProvider;
