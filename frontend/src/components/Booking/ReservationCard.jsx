import {
  Box,
  Button,
  Chip,
  Divider,
  Typography,
} from "@mui/material";
import {
  CalendarMonthOutlined,
  GroupOutlined,
  ScheduleOutlined,
  TableRestaurantOutlined,
} from "../Icons";
import { formatCurrency, formatDate, formatTime } from "../../utils/formatFunction";

const ReservationCard = ({ reservation, onCancel }) => {
  const isConfirmed = reservation.status === "Confirmed";
  const menuItems = reservation.itemsMenu || [];

  return (
    <Box component="article" className="surface reservation-card">
      <Box className="reservation-card-top">
        <Box className="reservation-table">
          <TableRestaurantOutlined />
          <Box>
            <Typography className="reservation-label">Table</Typography>
            <Typography className="reservation-table-number">
              {reservation.table_no}
            </Typography>
          </Box>
        </Box>
        <Chip
          size="small"
          label={reservation.status}
          color={isConfirmed ? "success" : "default"}
          variant={isConfirmed ? "filled" : "outlined"}
        />
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box className="reservation-facts">
        <Box>
          <CalendarMonthOutlined />
          <span>
            <small>Date</small>
            {formatDate(reservation.check_in_date)}
          </span>
        </Box>
        <Box>
          <ScheduleOutlined />
          <span>
            <small>Time</small>
            {formatTime(reservation.check_in_time)} –{" "}
            {formatTime(reservation.check_out_time)}
          </span>
        </Box>
        <Box>
          <GroupOutlined />
          <span>
            <small>Seats</small>
            Up to {reservation.capacity}
          </span>
        </Box>
      </Box>

      <Box className="reservation-menu">
        <Typography className="reservation-label">Pre-ordered dishes</Typography>
        {menuItems.length ? (
          <Box component="ul">
            {menuItems.map((item, index) => (
              <li key={`${item.name}-${index}`}>
                <span>{item.name}</span>
                <strong>× {item.quantity}</strong>
              </li>
            ))}
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            No dishes added — order at the table.
          </Typography>
        )}
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box className="reservation-card-bottom">
        <Box>
          <Typography className="reservation-label">Total paid</Typography>
          <Typography className="reservation-total">
            {formatCurrency(reservation.totalAmount)}
          </Typography>
        </Box>
        {onCancel && isConfirmed && (
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onCancel(reservation)}
          >
            Cancel booking
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default ReservationCard;
