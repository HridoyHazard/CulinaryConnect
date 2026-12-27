import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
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
import { useRegisterMutation } from "../Slice/userSlice";
import { getSafeRedirect } from "../utils/navigation";

const Register = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [showPassword, setShowPassword] = useState(false);
  const redirect = getSafeRedirect(location.search);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (userInfo) navigate(redirect, { replace: true });
  }, [navigate, redirect, userInfo]);

  const submitHandler = async (data) => {
    try {
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
      }).unwrap();
      toast.success("Account created. Sign in to continue.");
      const loginPath =
        redirect === "/"
          ? "/login"
          : `/login?redirect=${encodeURIComponent(redirect)}`;
      navigate(loginPath, { replace: true, state: { email: data.email } });
    } catch (error) {
      toast.error(
        error?.data?.message || "Unable to create your account. Please try again."
      );
    }
  };

  const loginLink =
    redirect === "/"
      ? "/login"
      : `/login?redirect=${encodeURIComponent(redirect)}`;

  return (
    <AuthLayout
      eyebrow="Join the table"
      title="Create your account."
      description="Save your favourite dishes, reserve a table in seconds, and manage every booking in one place."
    >
      <form
        className="auth-form"
        onSubmit={handleSubmit(submitHandler)}
        noValidate
      >
        <TextField
          {...register("name", {
            required: "Name is required",
            minLength: { value: 2, message: "Name must be at least 2 characters" },
            maxLength: { value: 80, message: "Name cannot exceed 80 characters" },
          })}
          label="Full name"
          autoComplete="name"
          fullWidth
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
        />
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
          {...register("password", {
            required: "Password is required",
            minLength: { value: 8, message: "Use at least 8 characters" },
            maxLength: { value: 72, message: "Password cannot exceed 72 characters" },
          })}
          label="Password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          fullWidth
          error={Boolean(errors.password)}
          helperText={errors.password?.message || "At least 8 characters"}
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
        <TextField
          {...register("confirmPassword", {
            required: "Please confirm your password",
            validate: (value) =>
              value === getValues("password") || "Passwords do not match",
          })}
          label="Confirm password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          fullWidth
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword?.message}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isLoading}
          endIcon={<ArrowForwardRounded />}
        >
          {isLoading ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <Typography className="auth-switch">
        Already have an account? <RouterLink to={loginLink}>Sign in</RouterLink>
      </Typography>
    </AuthLayout>
  );
};

export default Register;
