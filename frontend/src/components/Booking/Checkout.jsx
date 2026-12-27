import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  FormControlLabel,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowBackRounded,
  CalendarMonthOutlined,
  CreditCardRounded,
  LockOutlined,
  RestaurantMenuRounded,
} from "../Icons";
import StripeCheckout from "react-stripe-checkout";
import { toast } from "react-toastify";
import BookingSteps from "./BookingSteps";
import { clearCartItems } from "../../Slice/cartSlice";
import { useCreateReservationMutation } from "../../Slice/reservationSlice";
import { formatCurrency, formatDate, formatTime } from "../../utils/formatFunction";
import { getOptimizedImageUrl } from "../../utils/image";
import { calculateReservationPricing } from "../../utils/pricing";
import "./booking.css";

const stripePublicKey = process.env.REACT_APP_STRIPE_PUBLIC_KEY || "";

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { bookingInformation, selectedTable, cartItems } = useSelector(
    (state) => state.cart
  );
  const [createReservation, { isLoading: isPaying }] =
    useCreateReservationMutation();
  const [detailsConfirmed, setDetailsConfirmed] = useState(false);

  if (
    !bookingInformation?.name ||
    !bookingInformation?.email ||
    !bookingInformation?.checkInDate ||
    !bookingInformation?.checkInTime ||
    !bookingInformation?.checkOutTime
  ) {
    return <Navigate to="/information" replace />;
  }

  if (!selectedTable?._id) {
    return <Navigate to="/tablebook" replace />;
  }

  const pricing = calculateReservationPricing(cartItems);
  const amountInCents = Math.round(pricing.totalAmount * 100);

  const handleToken = async (token) => {
    try {
      await createReservation({
        customer_name: bookingInformation.name,
        customer_email: bookingInformation.email,
        check_in_date: bookingInformation.checkInDate,
        check_in_time: bookingInformation.checkInTime,
        check_out_time: bookingInformation.checkOutTime,
        tableId: selectedTable._id,
        itemsMenu: cartItems.map((item) => ({
          itemId: item._id,
          quantity: item.quantity,
        })),
        token,
      }).unwrap();

      toast.success("Your table is confirmed");
      dispatch(clearCartItems());
      navigate("/bookings", { replace: true });
    } catch (error) {
      toast.error(
        error?.data?.message ||
          "We could not complete your reservation. Please try again."
      );
    }
  };

  return (
    <Box component="section" className="page booking-page">
      <BookingSteps current={2} />

      <Box className="page-header booking-header">
        <Typography className="section-kicker">Step three of three</Typography>
        <Typography component="h1" className="section-title">
          One last look before we fire the grill.
        </Typography>
        <Typography className="section-lead">
          Review your table, timing, and pre-order. The amount below is
          calculated by our server again at payment time.
        </Typography>
      </Box>

      <Box className="checkout-layout">
        <Stack spacing={2.5}>
          <Box className="surface checkout-card">
            <Typography className="checkout-card-title">
              <CalendarMonthOutlined /> Visit details
            </Typography>
            <Box className="checkout-detail-grid">
              <Box>
                <small>Guest</small>
                <strong>{bookingInformation.name}</strong>
                <span>{bookingInformation.email}</span>
              </Box>
              <Box>
                <small>Date</small>
                <strong>{formatDate(bookingInformation.checkInDate)}</strong>
                <span>
                  {formatTime(bookingInformation.checkInTime)} –{" "}
                  {formatTime(bookingInformation.checkOutTime)}
                </span>
              </Box>
              <Box>
                <small>Table</small>
                <strong>Table {selectedTable.table_no}</strong>
                <span>Seats up to {selectedTable.seating_capacity} guests</span>
              </Box>
            </Box>
          </Box>

          <Box className="surface checkout-card">
            <Box className="checkout-card-heading">
              <Typography className="checkout-card-title">
                <RestaurantMenuRounded /> Your pre-order
              </Typography>
              <Button component={RouterLink} to="/cart" size="small">
                Edit order
              </Button>
            </Box>

            {cartItems.length === 0 ? (
              <Box className="checkout-no-items">
                <Typography variant="body2" color="text.secondary">
                  No dishes added yet. You can still reserve the table and order
                  when you arrive.
                </Typography>
                <Button
                  component={RouterLink}
                  to="/menu"
                  variant="outlined"
                  size="small"
                >
                  Browse the menu
                </Button>
              </Box>
            ) : (
              <Stack divider={<Divider flexItem />} sx={{ mt: 1 }}>
                {cartItems.map((item) => (
                  <Box key={item._id} className="checkout-order-row">
                    <img
                      src={getOptimizedImageUrl(item.picture, 160)}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                    />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography fontWeight={800} noWrap>
                        {item.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.quantity} × {formatCurrency(item.price)}
                      </Typography>
                    </Box>
                    <Typography fontWeight={800}>
                      {formatCurrency(item.price * item.quantity)}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>
        </Stack>

        <Box component="aside" className="surface checkout-payment">
          <Typography className="checkout-card-title">
            <CreditCardRounded /> Payment summary
          </Typography>

          <Stack spacing={1.4} sx={{ mt: 2.5 }}>
            <Box className="summary-row">
              <span>Table reservation</span>
              <strong>{formatCurrency(pricing.tableFee)}</strong>
            </Box>
            <Box className="summary-row">
              <span>Food & drinks</span>
              <strong>{formatCurrency(pricing.menuSubtotal)}</strong>
            </Box>
            <Box className="summary-row">
              <span>Tax (10%)</span>
              <strong>{formatCurrency(pricing.taxAmount)}</strong>
            </Box>
          </Stack>

          <Divider sx={{ my: 2.5 }} />

          <Box className="summary-row summary-total">
            <span>Total due</span>
            <strong>{formatCurrency(pricing.totalAmount)}</strong>
          </Box>

          <FormControlLabel
            sx={{ mt: 2.5, alignItems: "flex-start" }}
            control={
              <Checkbox
                checked={detailsConfirmed}
                onChange={(event) => setDetailsConfirmed(event.target.checked)}
                disabled={isPaying}
              />
            }
            label={
              <Typography variant="body2" sx={{ pt: 1, lineHeight: 1.55 }}>
                I confirm my date, table, and order details are correct.
              </Typography>
            }
          />

          <Box sx={{ mt: 1.5 }}>
            {stripePublicKey ? (
              <StripeCheckout
                name="Culinary Connect"
                description={`Table ${selectedTable.table_no} reservation`}
                amount={amountInCents}
                currency="USD"
                token={handleToken}
                stripeKey={stripePublicKey}
                locale="auto"
              >
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={!detailsConfirmed || isPaying}
                  startIcon={
                    isPaying ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <LockOutlined />
                    )
                  }
                  aria-live="polite"
                >
                  {isPaying
                    ? "Processing payment…"
                    : `Pay ${formatCurrency(pricing.totalAmount)}`}
                </Button>
              </StripeCheckout>
            ) : (
              <Alert severity="warning" sx={{ borderRadius: 2 }}>
                Online payment is not configured. Add{" "}
                <code>REACT_APP_STRIPE_PUBLIC_KEY</code> to the frontend
                environment before accepting reservations.
              </Alert>
            )}
          </Box>

          <Typography className="checkout-security-note">
            <LockOutlined fontSize="inherit" /> Payments are encrypted and
            processed by Stripe. Card details never touch our servers.
          </Typography>

          <Button
            component={RouterLink}
            to="/tablebook"
            color="inherit"
            startIcon={<ArrowBackRounded />}
            fullWidth
            disabled={isPaying}
            sx={{ mt: 1 }}
          >
            Choose a different table
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default Checkout;
