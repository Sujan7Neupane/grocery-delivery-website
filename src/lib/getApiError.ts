import axios from "axios";

export const getErrorMessage = (error: unknown): string => {
  let message: string;

  if (axios.isAxiosError(error)) {
    message = error.response?.data?.message ?? error.message;
  } else if (error instanceof Error) {
    message = error.message;
  } else if (error && typeof error === "object" && "message" in error) {
    message = String(error.message);
  } else if (typeof error === "string") {
    message = error;
  } else {
    message = "Something went wrong";
  }
  return message;
};
