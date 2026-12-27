import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Divider,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowBackRounded,
  ArrowForwardRounded,
  EventSeatOutlined,
  PeopleAltOutlined,
  TableRestaurantOutlined,
} from "../components/Icons";
import { setSelectedTable } from "../Slice/cartSlice";
import { useGetTableDetailsQuery } from "../Slice/tableSlice";
import { getImageSrcSet, getOptimizedImageUrl } from "../utils/image";
import "./tablePage.css";

const TableDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: table, isLoading, isError, error, refetch } =
    useGetTableDetailsQuery(id);

  if (isLoading) {
    return (
      <Box component="section" className="page table-detail-page">
        <Skeleton variant="rounded" height={460} sx={{ borderRadius: 5 }} />
      </Box>
    );
  }

  if (isError || !table) {
    return (
      <Box component="section" className="page">
        <Box className="surface empty-state">
          <TableRestaurantOutlined />
          <h3>Table not found</h3>
          <p>
            {error?.data?.message ||
              "This table may have been removed or the link is incorrect."}
          </p>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
            <Button variant="contained" onClick={refetch}>
              Try again
            </Button>
            <Button component={RouterLink} to="/tables" variant="outlined">
              View all tables
            </Button>
          </Stack>
        </Box>
      </Box>
    );
  }

  const available = table.status === "Available";

  const handleReserve = () => {
    if (!available) return;
    dispatch(setSelectedTable(table));
    if (userInfo) {
      navigate("/information");
    } else {
      navigate(`/login?redirect=${encodeURIComponent("/information")}`);
    }
  };

  return (
    <Box component="section" className="page table-detail-page">
      <Button
        component={RouterLink}
        to="/tables"
        color="inherit"
        startIcon={<ArrowBackRounded />}
        sx={{ mb: 3, px: 0 }}
      >
        All tables
      </Button>

      <Box className="table-detail-grid">
        <Box className="table-detail-image">
          <img
            src={getOptimizedImageUrl(table.picture, 1200)}
            srcSet={getImageSrcSet(table.picture, [640, 960, 1280])}
            sizes="(max-width: 900px) 100vw, 55vw"
            alt={`Dining table ${table.table_no}`}
            decoding="async"
          />
        </Box>

        <Box className="surface table-detail-info">
          <Typography className="section-kicker">Table details</Typography>
          <Box className="table-detail-heading">
            <Typography component="h1" className="section-title">
              Table {table.table_no}
            </Typography>
            <Chip
              label={table.status}
              color={available ? "success" : "default"}
              variant={available ? "filled" : "outlined"}
            />
          </Box>

          <Typography className="section-lead">
            {available
              ? "This table is ready to reserve. Choose your date and time next, then add dishes from the menu if you would like them waiting."
              : "This table is currently reserved. Take a look at the other tables in our dining room for another available spot."}
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Stack spacing={2.25}>
            <Box className="table-fact">
              <Box className="table-fact-icon">
                <PeopleAltOutlined />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Seating capacity
                </Typography>
                <Typography fontWeight={800}>
                  Up to {table.seating_capacity} guests
                </Typography>
              </Box>
            </Box>
            <Box className="table-fact">
              <Box className="table-fact-icon">
                <EventSeatOutlined />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Availability
                </Typography>
                <Typography fontWeight={800}>
                  {available ? "Available now" : "Currently reserved"}
                </Typography>
              </Box>
            </Box>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mt: 4 }}>
            <Button
              variant="contained"
              size="large"
              disabled={!available}
              onClick={handleReserve}
              endIcon={<ArrowForwardRounded />}
            >
              {available ? "Reserve this table" : "Currently unavailable"}
            </Button>
            {!available && (
              <Button component={RouterLink} to="/tables" variant="outlined" size="large">
                See other tables
              </Button>
            )}
          </Stack>
        </Box>
      </Box>
    </Box>
  );
};

export default TableDetail;
