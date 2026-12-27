import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Link as RouterLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Button, IconButton, InputAdornment, TextField, Typography } from "@mui/material";
import {
  ArrowForwardRounded,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from "../components/Icons";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import AuthLayout from "./AuthLayout";
import { useLoginMutation } from "../Slice/userSlice";
import { setCredentials } from "../Slice/authSlice";
import { getSafeRedirect } from "../utils/navigation";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const [login, { isLoading }] = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const redirect = getSafeRedirect(location.search);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: location.state?.email || "", password: "" },
  });

  useEffect(() => {
    if (userInfo) navigate(redirect, { replace: true });
  }, [navigate, redirect, userInfo]);

  const submitHandler = async (data) => {
    try {
      const response = await login(data).unwrap();
      dispatch(setCredentials(response.user));
      toast.success(`Welcome back, ${response.user.name.split(" ")[0]}`);
      navigate(redirect, { replace: true });
    } catch (error) {
      toast.error(error?.data?.message || "Unable to sign in. Please try again.");
    }
  };

  const registerLink =
    redirect === "/"
      ? "/register"
      : `/register?redirect=${encodeURIComponent(redirect)}`;

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Your table is ready."
      description="Sign in to order ahead, reserve a table, and keep track of your bookings."
    >
      <form
        className="auth-form"
        onSubmit={handleSubmit(submitHandler)}
        noValidate
      >
        <TextField
          {...register("email", {
            required: "Email is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
              message: "Enter a valid email address",
            },
          })}
          label="Email address"
          type="email"
          autoComplete="email"
          fullWidth
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
        />
        <TextField
          {...register("password", { required: "Password is required" })}
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          fullWidth
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword((visible) => !visible)}
                  edge="end"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <VisibilityOffOutlined />
                  ) : (
                    <VisibilityOutlined />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isLoading}
          endIcon={<ArrowForwardRounded />}
        >
          {isLoading ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <Typography className="auth-switch">
        New to Culinary Connect?{" "}
        <RouterLink to={registerLink}>Create an account</RouterLink>
      </Typography>
    </AuthLayout>
  );
};

export default Login;
