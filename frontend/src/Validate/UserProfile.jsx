import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowForwardRounded,
  BookOnlineOutlined,
  EmailOutlined,
  PersonOutlineRounded,
} from "../components/Icons";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import ReservationCard from "../components/Booking/ReservationCard";
import { useConfirm } from "../components/ConfirmDialog/ConfirmDialog";
import { setCredentials } from "../Slice/authSlice";
import {
  useCancelReservationMutation,
  useGetReservationsByUserQuery,
} from "../Slice/reservationSlice";
import { useUpdateProfileMutation } from "../Slice/userSlice";
import "./profilePage.css";

const UserProfile = () => {
  const dispatch = useDispatch();
  const confirm = useConfirm();
  const { userInfo } = useSelector((state) => state.auth);
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const {
    data: reservations = [],
    isLoading: reservationsLoading,
    isError: reservationsError,
    refetch: refetchReservations,
  } = useGetReservationsByUserQuery(userInfo._id);
  const [cancelReservation, { isLoading: isCancelling }] =
    useCancelReservationMutation();

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: userInfo.name,
      email: userInfo.email,
      password: "",
      confirmPassword: "",
    },
  });

  const submitProfileHandler = async (data) => {
    try {
      const payload = { name: data.name.trim(), email: data.email.trim() };
      if (data.password) payload.password = data.password;

      const response = await updateProfile(payload).unwrap();
      dispatch(setCredentials(response.user));
      reset({
        name: response.user.name,
        email: response.user.email,
        password: "",
        confirmPassword: "",
      });
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to update your profile");
    }
  };

  const handleCancel = async (reservation) => {
    const confirmed = await confirm({
      title: "Cancel this reservation?",
      message: `Table ${reservation.table_no} will be released for other guests.`,
      confirmLabel: "Cancel reservation",
      cancelLabel: "Keep booking",
      tone: "danger",
    });
    if (!confirmed) return;

    try {
      await cancelReservation(reservation._id).unwrap();
      toast.success("Reservation cancelled");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to cancel this reservation");
    }
  };

  const upcomingCount = reservations.filter(
    (reservation) => reservation.status === "Confirmed"
  ).length;

  return (
    <Box component="section" className="page profile-page">
      <Box className="page-header">
        <Typography className="section-kicker">Your account</Typography>
        <Typography component="h1" className="section-title">
          Hello, {userInfo.name.split(" ")[0]}.
        </Typography>
        <Typography className="section-lead">
          Keep your contact details current and review every table you have
          reserved.
        </Typography>
      </Box>

      <Box className="profile-layout">
        <Box component="aside" className="surface profile-summary">
          <Avatar className="profile-avatar">
            {userInfo.name.charAt(0).toUpperCase()}
          </Avatar>
          <Typography component="h2" className="profile-name">
            {userInfo.name}
          </Typography>
          <Chip
            size="small"
            label={userInfo.isAdmin ? "Administrator" : "Guest"}
            color={userInfo.isAdmin ? "secondary" : "default"}
          />

          <Divider sx={{ my: 2.5, width: "100%" }} />

          <Stack spacing={1.6} sx={{ width: "100%" }}>
            <Box className="profile-fact">
              <EmailOutlined fontSize="small" />
              <span>{userInfo.email}</span>
            </Box>
            <Box className="profile-fact">
              <BookOnlineOutlined fontSize="small" />
              <span>
                {upcomingCount} confirmed{" "}
                {upcomingCount === 1 ? "reservation" : "reservations"}
              </span>
            </Box>
            <Box className="profile-fact">
              <PersonOutlineRounded fontSize="small" />
              <span>Member account</span>
            </Box>
          </Stack>
        </Box>

        <Box className="surface profile-form-card">
          <Typography component="h2" className="profile-card-title">
            Personal details
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: 2.5 }}>
            Update your name or email, or choose a new password. Leave the
            password fields blank to keep your current one.
          </Typography>

          <Box
            component="form"
            onSubmit={handleSubmit(submitProfileHandler)}
            className="profile-form"
            noValidate
          >
            <Box className="profile-fields">
              <TextField
                {...register("name", {
                  required: "Name is required",
                  minLength: { value: 2, message: "Use at least 2 characters" },
                  maxLength: { value: 80, message: "Maximum 80 characters" },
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
                  minLength: { value: 8, message: "Use at least 8 characters" },
                  maxLength: { value: 72, message: "Maximum 72 characters" },
                })}
                label="New password"
                type="password"
                autoComplete="new-password"
                fullWidth
                error={Boolean(errors.password)}
                helperText={errors.password?.message || "Optional"}
              />
              <TextField
                {...register("confirmPassword", {
                  validate: (value) => {
                    const password = getValues("password");
                    if (!password) {
                      return !value || "Enter a new password first";
                    }
                    return value === password || "Passwords do not match";
                  },
                })}
                label="Confirm new password"
                type="password"
                autoComplete="new-password"
                fullWidth
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword?.message}
              />
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isUpdating}
              sx={{ mt: 3 }}
            >
              {isUpdating ? "Saving changes…" : "Save changes"}
            </Button>
          </Box>
        </Box>
      </Box>

      <Box className="profile-bookings">
        <Box className="profile-bookings-heading">
          <Box>
            <Typography className="section-kicker">Your tables</Typography>
            <Typography component="h2" className="section-title profile-bookings-title">
              Recent reservations
            </Typography>
          </Box>
          <Button
            component={RouterLink}
            to="/bookings"
            variant="outlined"
            endIcon={<ArrowForwardRounded />}
          >
            Manage bookings
          </Button>
        </Box>

        {reservationsLoading && (
          <Box className="profile-reservations-grid">
            {Array.from({ length: 2 }).map((_, index) => (
              <Skeleton
                key={index}
                variant="rounded"
                height={370}
                sx={{ borderRadius: 4 }}
              />
            ))}
          </Box>
        )}

        {reservationsError && (
          <Box className="surface empty-state">
            <BookOnlineOutlined />
            <h3>We could not load your reservations</h3>
            <Button variant="contained" onClick={refetchReservations} sx={{ mt: 1 }}>
              Try again
            </Button>
          </Box>
        )}

        {!reservationsLoading && !reservationsError && reservations.length === 0 && (
          <Box className="surface empty-state">
            <BookOnlineOutlined />
            <h3>No reservations yet</h3>
            <p>When you book a table, all the details will appear here.</p>
            <Button component={RouterLink} to="/information" variant="contained">
              Reserve a table
            </Button>
          </Box>
        )}

        {!reservationsLoading && !reservationsError && reservations.length > 0 && (
          <Box className="profile-reservations-grid">
            {reservations.slice(0, 3).map((reservation) => (
              <ReservationCard
                key={reservation._id}
                reservation={reservation}
                onCancel={isCancelling ? undefined : handleCancel}
              />
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default UserProfile;
