import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../components/Loading/Loader";
import { logout } from "../Slice/authSlice";
import { clearCartItems } from "../Slice/cartSlice";
import { useLogoutMutation } from "../Slice/userSlice";

const Logout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [logoutApiCall] = useLogoutMutation();
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const signOut = async () => {
      try {
        await logoutApiCall().unwrap();
      } catch {
        // The local session is still cleared below.
      } finally {
        dispatch(logout());
        dispatch(clearCartItems());
        toast.success("You have been signed out");
        navigate("/", { replace: true });
      }
    };

    signOut();
  }, [dispatch, logoutApiCall, navigate]);

  return <Loader label="Signing you out…" />;
};

export default Logout;
