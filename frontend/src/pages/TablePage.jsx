import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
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
  ArrowForwardRounded,
  PeopleAltOutlined,
  TableRestaurantOutlined,
} from "../components/Icons";
import { useGetTablesQuery } from "../Slice/tableSlice";
import { getImageSrcSet, getOptimizedImageUrl } from "../utils/image";
import "./tablePage.css";

const filters = ["All", "Available", "Booked"];

const TablePage = () => {
  const { data: tables = [], isLoading, isError, refetch } = useGetTablesQuery();
  const [filter, setFilter] = useState("All");

  const visibleTables = useMemo(
    () =>
      filter === "All"
        ? tables
        : tables.filter((table) => table.status === filter),
    [filter, tables]
  );
  const availableCount = tables.filter(
    (table) => table.status === "Available"
  ).length;

  return (
    <Box component="section" className="page tables-page">
      <Box className="page-header">
        <Typography className="section-kicker">Tables</Typography>
        <Typography component="h1" className="section-title">
          A table for every kind of evening.
        </Typography>
        <Typography className="section-lead">
          From a quiet corner for two to a generous table for the whole crew,
          find the spot that feels right and reserve it online.
        </Typography>
      </Box>

      {!isLoading && !isError && tables.length > 0 && (
        <Box className="tables-toolbar">
          <Stack direction="row" spacing={1} className="table-filters" role="group" aria-label="Filter tables">
            {filters.map((option) => (
              <Button
                key={option}
                size="small"
                variant={filter === option ? "contained" : "outlined"}
                color={filter === option ? "primary" : "inherit"}
                onClick={() => setFilter(option)}
                aria-pressed={filter === option}
              >
                {option}
              </Button>
            ))}
          </Stack>
          <Typography className="availability-note" aria-live="polite">
            <strong>{availableCount}</strong> of {tables.length} tables available
          </Typography>
        </Box>
      )}

      {isLoading && (
        <Box className="tables-grid" aria-label="Loading tables">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              variant="rounded"
              height={350}
              sx={{ borderRadius: 4 }}
            />
          ))}
        </Box>
      )}

      {isError && (
        <Box className="surface empty-state">
          <TableRestaurantOutlined />
          <h3>We could not load the dining room</h3>
          <p>Check your connection and try again.</p>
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
        </Box>
      )}

      {!isLoading && !isError && tables.length > 0 && visibleTables.length === 0 && (
        <Box className="surface empty-state">
          <TableRestaurantOutlined />
          <h3>No {filter.toLowerCase()} tables right now</h3>
          <p>Try another filter to see the rest of the dining room.</p>
          <Button variant="outlined" onClick={() => setFilter("All")}>
            Show all tables
          </Button>
        </Box>
      )}

      {!isLoading && !isError && visibleTables.length > 0 && (
        <Box className="tables-grid">
          {visibleTables.map((table) => {
            const available = table.status === "Available";
            return (
              <Card component="article" className="table-card" key={table._id}>
                <Box className="table-card-media">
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
                    className="table-card-status"
                  />
                </Box>
                <Box className="table-card-body">
                  <Box>
                    <Typography component="h2" className="table-card-title">
                      Table {table.table_no}
                    </Typography>
                    <Typography className="table-card-capacity">
                      <PeopleAltOutlined fontSize="small" /> Seats up to{" "}
                      {table.seating_capacity} guests
                    </Typography>
                  </Box>
                  <Button
                    component={RouterLink}
                    to={`/tables/${table._id}`}
                    variant={available ? "contained" : "outlined"}
                    color={available ? "primary" : "inherit"}
                    endIcon={<ArrowForwardRounded />}
                    fullWidth
                  >
                    {available ? "View & reserve" : "View table"}
                  </Button>
                </Box>
              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default TablePage;
