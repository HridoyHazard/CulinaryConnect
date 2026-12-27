import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowBackRounded,
  ArrowForwardRounded,
  CheckCircleRounded,
  PeopleAltOutlined,
  TableRestaurantOutlined,
} from "../Icons";
import BookingSteps from "./BookingSteps";
import { setSelectedTable } from "../../Slice/cartSlice";
import { useGetTablesQuery } from "../../Slice/tableSlice";
import { getImageSrcSet, getOptimizedImageUrl } from "../../utils/image";
import "./booking.css";

const TableBook = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { bookingInformation, selectedTable } = useSelector(
    (state) => state.cart
  );
  const { data: tables = [], isLoading, isError, refetch } = useGetTablesQuery();
  const [selectedId, setSelectedId] = useState(selectedTable?._id || null);

  if (!bookingInformation?.checkInDate || !bookingInformation?.checkOutTime) {
    return <Navigate to="/information" replace />;
  }

  const chosenTable = tables.find((table) => table._id === selectedId);

  const handleProceed = () => {
    if (!chosenTable || chosenTable.status !== "Available") return;
    dispatch(setSelectedTable(chosenTable));
    navigate("/checkout");
  };

  return (
    <Box component="section" className="page booking-page">
      <BookingSteps current={1} />

      <Box className="page-header booking-header">
        <Typography className="section-kicker">Step two of three</Typography>
        <Typography component="h1" className="section-title">
          Pick your favourite spot.
        </Typography>
        <Typography className="section-lead">
          Available tables update live. Choose the setting that suits your
          party — we will hold it while you complete checkout.
        </Typography>
      </Box>

      {isLoading && (
        <Box className="table-choice-grid" aria-label="Loading tables">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rounded"
              height={330}
              sx={{ borderRadius: 4 }}
            />
          ))}
        </Box>
      )}

      {isError && (
        <Box className="surface empty-state">
          <TableRestaurantOutlined />
          <h3>We could not load table availability</h3>
          <p>Please try again before continuing with your reservation.</p>
          <Button variant="contained" onClick={refetch}>
            Try again
          </Button>
        </Box>
      )}

      {!isLoading && !isError && tables.length === 0 && (
        <Box className="surface empty-state">
          <TableRestaurantOutlined />
          <h3>No tables have been added yet</h3>
          <p>Please check back soon or contact the restaurant directly.</p>
          <Button component={RouterLink} to="/" variant="outlined">
            Return home
          </Button>
        </Box>
      )}

      {!isLoading && !isError && tables.length > 0 && (
        <Box className="table-choice-grid">
          {tables.map((table) => {
            const available = table.status === "Available";
            const selected = selectedId === table._id;

            return (
              <Card
                component="button"
                type="button"
                key={table._id}
                className={`table-choice${selected ? " selected" : ""}`}
                onClick={() => available && setSelectedId(table._id)}
                disabled={!available}
                aria-pressed={selected}
                aria-label={`Table ${table.table_no}, seats ${table.seating_capacity}, ${table.status}`}
              >
                <Box className="table-choice-media">
                  <img
                    src={getOptimizedImageUrl(table.picture, 720)}
                    srcSet={getImageSrcSet(table.picture)}
                    sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 360px"
                    alt={`Dining table ${table.table_no}`}
                    loading="lazy"
                    decoding="async"
                  />
                  <Chip
                    size="small"
                    label={table.status}
                    color={available ? "success" : "default"}
                    className="table-choice-status"
                  />
                  {selected && (
                    <CheckCircleRounded
                      className="table-choice-check"
                      aria-hidden="true"
                    />
                  )}
                </Box>
                <Box className="table-choice-body">
                  <Typography component="span" className="table-choice-number">
                    Table {table.table_no}
                  </Typography>
                  <Box className="table-choice-capacity">
                    <PeopleAltOutlined fontSize="small" />
                    <span>Seats up to {table.seating_capacity} guests</span>
                  </Box>
                  <Typography className="table-choice-note">
                    {available
                      ? selected
                        ? "Selected for your booking"
                        : "Available — select this table"
                      : "Currently reserved by another guest"}
                  </Typography>
                </Box>
              </Card>
            );
          })}
        </Box>
      )}

      <Stack
        direction={{ xs: "column-reverse", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", sm: "center" }}
        spacing={1.5}
        className="surface booking-action-bar"
      >
        <Button
          component={RouterLink}
          to="/information"
          color="inherit"
          startIcon={<ArrowBackRounded />}
        >
          Edit date & details
        </Button>
        <Box sx={{ textAlign: { xs: "center", sm: "right" } }}>
          <Typography variant="caption" color="text.secondary" display="block">
            {chosenTable
              ? `Table ${chosenTable.table_no} · seats ${chosenTable.seating_capacity}`
              : "Select an available table to continue"}
          </Typography>
          <Button
            variant="contained"
            size="large"
            disabled={!chosenTable || chosenTable.status !== "Available"}
            onClick={handleProceed}
            endIcon={<ArrowForwardRounded />}
            sx={{ mt: 0.75 }}
          >
            Continue to checkout
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

export default TableBook;
