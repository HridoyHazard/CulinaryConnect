import { Box } from "@mui/material";
import { CheckRounded } from "../Icons";

const steps = ["Date & details", "Choose a table", "Confirm & pay"];

const BookingSteps = ({ current = 0 }) => (
  <Box component="nav" aria-label="Booking progress" className="booking-steps">
    <ol>
      {steps.map((label, index) => {
        const state = index < current ? "done" : index === current ? "active" : "upcoming";
        return (
          <li key={label} className={state} aria-current={state === "active" ? "step" : undefined}>
            <span className="step-number" aria-hidden="true">
              {state === "done" ? <CheckRounded fontSize="small" /> : index + 1}
            </span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  </Box>
);

export default BookingSteps;
