import "./App.css";
import { RouterProvider } from "@tanstack/react-router";
import { router } from "./router";
import useAuthContext from "./hooks/useAuthContext";

function App() {
  const auth = useAuthContext();

  return <RouterProvider router={router} context={{ auth }} />;
}

export default App;
