import { XCircle } from "lucide-react";

const Unauthorized = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <XCircle size={64} className="mb-4 text-red-500" />

      <h1 className="text-2xl font-semibold text-gray-900">Access Denied</h1>

      <p className="mt-2 text-center text-sm text-gray-500">
        You don't have permission to access this page.
      </p>
    </div>
  );
};

export default Unauthorized;
