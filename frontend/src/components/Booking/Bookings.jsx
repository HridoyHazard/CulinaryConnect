import { useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Skeleton,
  Typography,
} from "@mui/material";
import { EventBusyOutlined } from "../Icons";
import { toast } from "react-toastify";
import ReservationCard from "./ReservationCard";
import { useConfirm } from "../ConfirmDialog/ConfirmDialog";
import {
  useCancelReservationMutation,
  useGetReservationsByUserQuery,
} from "../../Slice/reservationSlice";
import "./booking.css";

const Bookings = () => {
  const confirm = useConfirm();
  const { userInfo } = useSelector((state) => state.auth);
  const {
    data: reservations = [],
    isLoading,
    isError,
    refetch,
  } = useGetReservationsByUserQuery(userInfo._id);
  const [cancelReservation, { isLoading: isCancelling }] =
    useCancelReservationMutation();

  const handleCancel = async (reservation) => {
    const confirmed = await confirm({
      title: "Cancel this reservation?",
      message: `Table ${reservation.table_no} on ${new Date(
        reservation.check_in_date
      ).toLocaleDateString()} will be released for other guests.`,
      confirmLabel: "Cancel reservation",
      cancelLabel: "Keep booking",
      tone: "danger",
    });

    if (!confirmed) return;

    try {
      await cancelReservation(reservation._id).unwrap();
      toast.success("Reservation cancelled and table released");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to cancel this reservation");
    }
  };

  return (
    <Box component="section" className="page bookings-page">
      <Box className="page-header bookings-header">
        <Box>
          <Typography className="section-kicker">Your reservations</Typography>
          <Typography component="h1" className="section-title">
            Plans worth looking forward to.
          </Typography>
          <Typography className="section-lead">
            Every confirmed table, pre-order, and visit detail lives here.
          </Typography>
        </Box>
        <Button
          component={RouterLink}
          to="/information"
          variant="contained"
          size="large"
        >
          Book another table
        </Button>
      </Box>

      {isLoading && (
        <Box className="reservations-grid" aria-label="Loading bookings">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rounded"
              height={390}
              sx={{ borderRadius: 4 }}
            />
          ))}
        </Box>
      )}

      {isError && (
        <Box className="surface empty-state">
          <EventBusyOutlined />
          <h3>We could not load your bookings</h3>
          <p>Please check your connection and try again.</p>
          <Button variant="contained" onClick={refetch}>
            Try again
          </Button>
        </Box>
      )}

      {!isLoading && !isError && reservations.length === 0 && (
        <Box className="surface empty-state">
          <EventBusyOutlined />
          <h3>No reservations yet</h3>
          <p>
            Choose a date, pick your favourite table, and we will take care of
            the rest.
          </p>
          <Button
            component={RouterLink}
            to="/information"
            variant="contained"
          >
            Reserve a table
          </Button>
        </Box>
      )}

      {!isLoading && !isError && reservations.length > 0 && (
        <Box className="reservations-grid">
          {reservations.map((reservation) => (
            <ReservationCard
              key={reservation._id}
              reservation={reservation}
              onCancel={isCancelling ? undefined : handleCancel}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Bookings;
