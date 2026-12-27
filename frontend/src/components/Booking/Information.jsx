import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { ArrowBackRounded, ArrowForwardRounded } from "../Icons";
import { DatePicker, LocalizationProvider, TimePicker } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { toast } from "react-toastify";
import BookingSteps from "./BookingSteps";
import { saveBookingInformation } from "../../Slice/cartSlice";
import "./booking.css";

const asValidDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const combineDateAndTime = (date, time) => {
  if (!date || !time) return null;
  const combined = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    time.getHours(),
    time.getMinutes(),
    0,
    0
  );
  return Number.isNaN(combined.getTime()) ? null : combined;
};

const isSameOrFutureDay = (date) => {
  if (!date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selected = new Date(date);
  selected.setHours(0, 0, 0, 0);
  return selected >= today;
};

const Information = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo, bookingInformation: bookingData } = useSelector(
    (state) => ({
      userInfo: state.auth.userInfo,
      bookingInformation: state.cart.bookingInformation,
    })
  );

  const [name, setName] = useState(bookingData?.name || userInfo?.name || "");
  const [email, setEmail] = useState(bookingData?.email || userInfo?.email || "");
  const [checkInDate, setCheckInDate] = useState(
    asValidDate(bookingData?.checkInDate)
  );
  const [checkInTime, setCheckInTime] = useState(
    asValidDate(bookingData?.checkInTime)
  );
  const [checkOutTime, setCheckOutTime] = useState(
    asValidDate(bookingData?.checkOutTime)
  );
  const [submitted, setSubmitted] = useState(false);

  const checkInDateTime = combineDateAndTime(checkInDate, checkInTime);
  const checkOutDateTime = combineDateAndTime(checkInDate, checkOutTime);
  const now = new Date();

  const errors = {
    name:
      name.trim().length < 2 || name.trim().length > 80
        ? "Enter a name between 2 and 80 characters."
        : "",
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
      ? "Enter a valid email address."
      : "",
    checkInDate: !checkInDate
      ? "Choose a date for your visit."
      : !isSameOrFutureDay(checkInDate)
      ? "Choose today or a future date."
      : "",
    checkInTime: !checkInTime
      ? "Choose an arrival time."
      : checkInDate && checkInDateTime && checkInDateTime <= now
      ? "Choose a future arrival time."
      : "",
    checkOutTime: !checkOutTime
      ? "Choose a departure time."
      : checkInDateTime && checkOutDateTime && checkOutDateTime <= checkInDateTime
      ? "Departure must be after arrival."
      : "",
  };

  const hasErrors = Object.values(errors).some(Boolean);
  const visibleError = (key, force = false) =>
    submitted || force ? errors[key] : "";

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);

    if (hasErrors) {
      toast.error("Please review the highlighted details");
      return;
    }

    dispatch(
      saveBookingInformation({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        checkInDate: checkInDate.toISOString(),
        checkInTime: checkInDateTime.toISOString(),
        checkOutTime: checkOutDateTime.toISOString(),
      })
    );

    navigate("/tablebook");
  };

  return (
    <Box component="section" className="page page-narrow booking-page">
      <BookingSteps current={0} />

      <Box className="page-header booking-header">
        <Typography className="section-kicker">Step one of three</Typography>
        <Typography component="h1" className="section-title">
          When shall we set the table?
        </Typography>
        <Typography className="section-lead">
          Tell us who is joining and when you would like to arrive. You can
          review everything before paying.
        </Typography>
      </Box>

      <Box component="form" onSubmit={handleSubmit} className="surface booking-card" noValidate>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <Box className="booking-fields">
            <TextField
              label="Full name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              fullWidth
              error={Boolean(visibleError("name"))}
              helperText={visibleError("name")}
              inputProps={{ maxLength: 80 }}
            />
            <TextField
              label="Email address"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              fullWidth
              error={Boolean(visibleError("email"))}
              helperText={visibleError("email")}
            />

            <Box className="field-span-2">
              <DatePicker
                label="Visit date"
                value={checkInDate}
                onChange={setCheckInDate}
                disablePast
                format="EEE, MMM d, yyyy"
                slotProps={{
                  textField: {
                    fullWidth: true,
                    error: Boolean(visibleError("checkInDate")),
                    helperText: visibleError("checkInDate"),
                  },
                }}
              />
            </Box>

            <TimePicker
              label="Arrival time"
              value={checkInTime}
              onChange={setCheckInTime}
              format="h:mm a"
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: Boolean(visibleError("checkInTime")),
                  helperText: visibleError("checkInTime"),
                },
              }}
            />
            <TimePicker
              label="Departure time"
              value={checkOutTime}
              onChange={setCheckOutTime}
              format="h:mm a"
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: Boolean(
                    visibleError("checkOutTime", Boolean(checkOutTime))
                  ),
                  helperText: visibleError(
                    "checkOutTime",
                    Boolean(checkOutTime)
                  ),
                },
              }}
            />
          </Box>
        </LocalizationProvider>

        <Stack
          direction={{ xs: "column-reverse", sm: "row" }}
          justifyContent="space-between"
          spacing={1.5}
          className="booking-actions"
        >
          <Button
            component={RouterLink}
            to="/cart"
            color="inherit"
            startIcon={<ArrowBackRounded />}
          >
            Back to order
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="large"
            endIcon={<ArrowForwardRounded />}
          >
            Choose a table
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};

export default Information;
