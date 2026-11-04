"use client";

import axios from "axios";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/slices/userSlice";
import { getErrorMessage } from "../lib/getApiError";
import { AppDispatch } from "../redux/store";

export const useGetCurrentUser = () => {
  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    const getUser = async () => {
      try {
        const response = await axios.get("/api/current-user");
        // console.log(response.data);
        dispatch(setUser(response.data));
      } catch (error) {
        // console.log(error);
        getErrorMessage(error);
      }
    };

    getUser();
  }, []);
};
