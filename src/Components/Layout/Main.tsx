import { Provider } from "react-redux";
import { store } from "../../redux/store";
import router from "../../Routes/Routes";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
// import { SocketProvider } from "../../context/SocketProvider";

const Main = () => {
  return (
    <div>
      <Provider store={store}>
        {/* <SocketProvider> */}
        <Toaster position="top-center" />
        <RouterProvider router={router} />
        {/* </SocketProvider> */}
      </Provider>
    </div>
  );
};

export default Main;
