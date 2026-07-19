import { useRouteError, isRouteErrorResponse } from "react-router";

export default function ErrorPage() {
  const error = useRouteError();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        <h1 className="text-4xl font-black text-red-500 mb-2">Oops!</h1>
        <p className="text-gray-600 mb-4">Algo salió mal.</p>
        <p className="text-sm text-gray-400 font-mono">
          {isRouteErrorResponse(error)
            ? `${error.status} ${error.statusText}`
            : error instanceof Error
              ? error.message
              : "Error desconocido"}
        </p>
      </div>
    </div>
  );
}
