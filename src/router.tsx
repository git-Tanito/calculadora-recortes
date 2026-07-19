import { createBrowserRouter } from "react-router";
import HomePage from "./routes/Home";
import ErrorPage from "./routes/Error";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: HomePage,
    ErrorBoundary: ErrorPage
  }
]);
