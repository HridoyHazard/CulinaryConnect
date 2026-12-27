import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Skeleton,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AddRounded,
  BookOnlineOutlined,
  CancelOutlined,
  DashboardOutlined,
  DeleteOutlineRounded,
  EditOutlined,
  GroupOutlined,
  PeopleAltOutlined,
  RestaurantMenuRounded,
  TableRestaurantOutlined,
  UploadFileOutlined,
} from "../components/Icons";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useConfirm } from "../components/ConfirmDialog/ConfirmDialog";
import {
  useCreateMenuMutation,
  useDeleteMenuMutation,
  useGetMenuQuery,
  useUpdateMenuMutation,
} from "../Slice/menuSlice";
import {
  useCancelReservationMutation,
  useDeleteReservationMutation,
  useGetReservationsQuery,
} from "../Slice/reservationSlice";
import {
  useCreateTableMutation,
  useDeleteTableMutation,
  useGetTablesQuery,
  useUpdateTableMutation,
} from "../Slice/tableSlice";
import { useDeleteUserMutation, useGetUsersQuery } from "../Slice/userSlice";
import { formatCurrency, formatDate, formatTime } from "../utils/formatFunction";
import { getOptimizedImageUrl } from "../utils/image";
import { uploadImage } from "../utils/uploadImage";
import "./adminDashboard.css";

const menuCategories = [
  "Breakfast",
  "Appetizers",
  "Entrees",
  "Salads",
  "Pasta",
  "Desserts",
  "Beverages",
];

const AdminUserProfile = () => {
  const confirm = useConfirm();
  const [currentTab, setCurrentTab] = useState("dashboard");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [dialogType, setDialogType] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const {
    data: users = [],
    isLoading: usersLoading,
    isError: usersError,
    refetch: refetchUsers,
  } = useGetUsersQuery();
  const {
    data: tables = [],
    isLoading: tablesLoading,
    isError: tablesError,
    refetch: refetchTables,
  } = useGetTablesQuery();
  const {
    data: menu = [],
    isLoading: menuLoading,
    isError: menuError,
    refetch: refetchMenu,
  } = useGetMenuQuery();
  const {
    data: reservations = [],
    isLoading: reservationsLoading,
    isError: reservationsError,
    refetch: refetchReservations,
  } = useGetReservationsQuery();

  const [createTable] = useCreateTableMutation();
  const [updateTable] = useUpdateTableMutation();
  const [deleteTable] = useDeleteTableMutation();
  const [createMenu] = useCreateMenuMutation();
  const [updateMenu] = useUpdateMenuMutation();
  const [deleteMenu] = useDeleteMenuMutation();
  const [cancelReservation] = useCancelReservationMutation();
  const [deleteReservation] = useDeleteReservationMutation();
  const [deleteUser] = useDeleteUserMutation();

  const {
    register,
    handleSubmit,
    reset,
    control,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: {} });

  const selectedFile = watch("image")?.[0];
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const anyError = usersError || tablesError || menuError || reservationsError;
  const loadingDashboard =
    usersLoading || tablesLoading || menuLoading || reservationsLoading;

  const guestUsers = useMemo(
    () => users.filter((user) => !user.isAdmin),
    [users]
  );
  const availableTables = tables.filter(
    (table) => table.status === "Available"
  ).length;
  const activeReservations = reservations.filter(
    (reservation) => reservation.status === "Confirmed"
  ).length;

  const refetchAll = () => {
    refetchUsers();
    refetchTables();
    refetchMenu();
    refetchReservations();
  };

  const handleOpenDialog = (type, item = null) => {
    setDialogType(type);
    setSelectedItem(item);

    if (type === "table") {
      reset(
        item
          ? {
              table_no: item.table_no,
              seating_capacity: item.seating_capacity,
              status: item.status,
            }
          : { table_no: "", seating_capacity: 2, status: "Available" }
      );
    } else {
      reset(
        item
          ? {
              name: item.name,
              description: item.description,
              price: item.price,
              category: item.category,
            }
          : {
              name: "",
              description: "",
              price: "",
              category: "Entrees",
            }
      );
    }

    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    if (isSaving) return;
    setOpenDialog(false);
    setSelectedItem(null);
    reset({});
  };

  const onSubmit = async (data) => {
    setIsSaving(true);

    try {
      let picture = selectedItem?.picture;
      const file = data.image?.[0];

      if (file) {
        picture = await uploadImage(file);
      }

      if (dialogType === "table") {
        if (!picture) throw new Error("Please upload a table image");

        const payload = {
          table_no: String(data.table_no).trim(),
          seating_capacity: Number(data.seating_capacity),
          status: data.status,
          picture,
        };

        if (selectedItem) {
          await updateTable({ _id: selectedItem._id, ...payload }).unwrap();
          toast.success("Table updated");
        } else {
          await createTable(payload).unwrap();
          toast.success("Table created");
        }
      }

      if (dialogType === "menu") {
        if (!picture) throw new Error("Please upload a dish image");

        const payload = {
          name: data.name.trim(),
          description: data.description.trim(),
          price: Number(data.price),
          category: data.category,
          picture,
        };

        if (selectedItem) {
          await updateMenu({ _id: selectedItem._id, ...payload }).unwrap();
          toast.success("Menu item updated");
        } else {
          await createMenu(payload).unwrap();
          toast.success("Menu item created");
        }
      }

      setIsSaving(false);
      setOpenDialog(false);
      setSelectedItem(null);
      reset({});
    } catch (error) {
      setIsSaving(false);
      toast.error(
        error?.data?.message || error?.message || "The operation failed"
      );
    }
  };

  const handleDelete = async (type, item) => {
    const noun =
      type === "table"
        ? "table"
        : type === "menu"
        ? "menu item"
        : type === "reservation"
        ? "reservation"
        : "user";

    const confirmed = await confirm({
      title: `Delete this ${noun}?`,
      message:
        type === "reservation"
          ? "This permanently removes the reservation record. This cannot be undone."
          : `This permanently deletes the ${noun}. This cannot be undone.`,
      confirmLabel: `Delete ${noun}`,
      cancelLabel: "Keep it",
      tone: "danger",
    });
    if (!confirmed) return;

    try {
      if (type === "table") await deleteTable(item._id).unwrap();
      if (type === "menu") await deleteMenu(item._id).unwrap();
      if (type === "reservation") await deleteReservation(item._id).unwrap();
      if (type === "user") await deleteUser(item._id).unwrap();
      toast.success(`${noun[0].toUpperCase()}${noun.slice(1)} deleted`);
    } catch (error) {
      toast.error(error?.data?.message || `Unable to delete the ${noun}`);
    }
  };

  const handleCancelReservation = async (reservation) => {
    const confirmed = await confirm({
      title: "Cancel this reservation?",
      message: `Table ${reservation.table_no} will be released for other guests.`,
      confirmLabel: "Cancel reservation",
      cancelLabel: "Keep reservation",
      tone: "danger",
    });
    if (!confirmed) return;

    try {
      await cancelReservation(reservation._id).unwrap();
      toast.success("Reservation cancelled and table released");
    } catch (error) {
      toast.error(error?.data?.message || "Unable to cancel the reservation");
    }
  };

  const imagePreview = previewUrl || selectedItem?.picture || "";

  return (
    <Box component="section" className="page admin-page">
      <Box className="admin-header">
        <Box>
          <Typography className="section-kicker">Operations</Typography>
          <Typography component="h1" className="section-title">
            Restaurant dashboard
          </Typography>
          <Typography className="section-lead">
            Manage the dining room, menu, reservations, and guest accounts from
            one place.
          </Typography>
        </Box>
        {["dashboard", "tables", "menu"].includes(currentTab) && (
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() =>
              handleOpenDialog(currentTab === "menu" ? "menu" : "table")
            }
          >
            {currentTab === "menu" ? "Add menu item" : "Add table"}
          </Button>
        )}
      </Box>

      <Box className="surface admin-tabs-wrap">
        <Tabs
          value={currentTab}
          onChange={(_event, value) => setCurrentTab(value)}
          variant="scrollable"
          allowScrollButtonsMobile
          aria-label="Dashboard sections"
        >
          <Tab value="dashboard" label="Overview" icon={<DashboardOutlined />} iconPosition="start" />
          <Tab value="tables" label="Tables" icon={<TableRestaurantOutlined />} iconPosition="start" />
          <Tab value="menu" label="Menu" icon={<RestaurantMenuRounded />} iconPosition="start" />
          <Tab value="reservations" label="Reservations" icon={<BookOnlineOutlined />} iconPosition="start" />
          <Tab value="users" label="Users" icon={<GroupOutlined />} iconPosition="start" />
        </Tabs>
      </Box>

      {anyError && (
        <Alert
          severity="error"
          sx={{ mb: 3, borderRadius: 3 }}
          action={
            <Button color="inherit" size="small" onClick={refetchAll}>
              Retry
            </Button>
          }
        >
          Some dashboard data could not be loaded. Check your connection or sign
          in again.
        </Alert>
      )}

      {currentTab === "dashboard" && (
        <Box>
          <Grid container spacing={2.5}>
            {[
              {
                label: "Tables",
                value: tables.length,
                note: `${availableTables} available now`,
                icon: <TableRestaurantOutlined />,
              },
              {
                label: "Menu items",
                value: menu.length,
                note: "Across all courses",
                icon: <RestaurantMenuRounded />,
              },
              {
                label: "Active reservations",
                value: activeReservations,
                note: `${reservations.length} total records`,
                icon: <BookOnlineOutlined />,
              },
              {
                label: "Guest accounts",
                value: guestUsers.length,
                note: "Non-admin users",
                icon: <PeopleAltOutlined />,
              },
            ].map((stat) => (
              <Grid item xs={12} sm={6} lg={3} key={stat.label}>
                <Box className="surface admin-stat-card">
                  <Box className="admin-stat-icon">{stat.icon}</Box>
                  <Typography className="admin-stat-label">{stat.label}</Typography>
                  {loadingDashboard ? (
                    <Skeleton width={70} height={52} />
                  ) : (
                    <Typography className="admin-stat-value">{stat.value}</Typography>
                  )}
                  <Typography className="admin-stat-note">{stat.note}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>

          <Box className="surface admin-panel">
            <Box className="admin-panel-heading">
              <Box>
                <Typography component="h2" className="admin-panel-title">
                  Latest reservations
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  The five most recent booking records.
                </Typography>
              </Box>
              <Button onClick={() => setCurrentTab("reservations")}>
                View all
              </Button>
            </Box>

            <TableContainer className="admin-table-wrap">
              <Table size="small" aria-label="Latest reservations">
                <TableHead>
                  <TableRow>
                    <TableCell>Guest</TableCell>
                    <TableCell>Visit</TableCell>
                    <TableCell>Table</TableCell>
                    <TableCell align="right">Total</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reservations.slice(0, 5).map((reservation) => (
                    <TableRow key={reservation._id} hover>
                      <TableCell>
                        <Typography fontWeight={700} fontSize="0.84rem">
                          {reservation.customer_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {reservation.customer_email}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {formatDate(reservation.check_in_date)} ·{" "}
                        {formatTime(reservation.check_in_time)}
                      </TableCell>
                      <TableCell>{reservation.table_no}</TableCell>
                      <TableCell align="right">
                        {formatCurrency(reservation.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={reservation.status}
                          color={
                            reservation.status === "Confirmed"
                              ? "success"
                              : "default"
                          }
                          variant={
                            reservation.status === "Confirmed"
                              ? "filled"
                              : "outlined"
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                  {!reservationsLoading && reservations.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                        No reservations yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      )}

      {currentTab === "tables" && (
        <Box className="surface admin-panel">
          <Box className="admin-panel-heading">
            <Box>
              <Typography component="h2" className="admin-panel-title">
                Dining room
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {tables.length} tables · {availableTables} available
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={() => handleOpenDialog("table")}
            >
              Add table
            </Button>
          </Box>

          <TableContainer className="admin-table-wrap">
            <Table aria-label="Tables">
              <TableHead>
                <TableRow>
                  <TableCell>Table</TableCell>
                  <TableCell>Capacity</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tablesLoading && (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} />
                    </TableCell>
                  </TableRow>
                )}
                {tables.map((table) => (
                  <TableRow key={table._id} hover>
                    <TableCell>
                      <Box className="admin-table-identity">
                        <img
                          src={getOptimizedImageUrl(table.picture, 160)}
                          alt=""
                          loading="lazy"
                        />
                        <strong>Table {table.table_no}</strong>
                      </Box>
                    </TableCell>
                    <TableCell>{table.seating_capacity} guests</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={table.status}
                        color={
                          table.status === "Available" ? "success" : "default"
                        }
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit table">
                        <IconButton
                          onClick={() => handleOpenDialog("table", table)}
                          aria-label={`Edit table ${table.table_no}`}
                        >
                          <EditOutlined />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete table">
                        <IconButton
                          color="error"
                          onClick={() => handleDelete("table", table)}
                          aria-label={`Delete table ${table.table_no}`}
                        >
                          <DeleteOutlineRounded />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {!tablesLoading && tables.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      No tables yet. Add the first table to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {currentTab === "menu" && (
        <Box>
          <Box className="admin-section-heading">
            <Box>
              <Typography component="h2" className="admin-panel-title">
                Menu management
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {menu.length} dishes across the menu
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={() => handleOpenDialog("menu")}
            >
              Add menu item
            </Button>
          </Box>

          {menuLoading ? (
            <Box className="admin-menu-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton
                  key={index}
                  variant="rounded"
                  height={360}
                  sx={{ borderRadius: 4 }}
                />
              ))}
            </Box>
          ) : menu.length === 0 ? (
            <Box className="surface empty-state">
              <RestaurantMenuRounded />
              <h3>No menu items yet</h3>
              <p>Add the first dish so guests can start building an order.</p>
              <Button
                variant="contained"
                onClick={() => handleOpenDialog("menu")}
              >
                Add menu item
              </Button>
            </Box>
          ) : (
            <Box className="admin-menu-grid">
              {menu.map((item) => (
                <Card component="article" className="admin-menu-card" key={item._id}>
                  <Box className="admin-menu-media">
                    <img
                      src={getOptimizedImageUrl(item.picture, 520)}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                    />
                    <Chip
                      size="small"
                      label={item.category}
                      className="admin-menu-category"
                    />
                  </Box>
                  <Box className="admin-menu-body">
                    <Box className="admin-menu-title-row">
                      <Typography component="h3" className="admin-menu-title">
                        {item.name}
                      </Typography>
                      <strong>{formatCurrency(item.price)}</strong>
                    </Box>
                    <Typography className="admin-menu-description">
                      {item.description}
                    </Typography>
                    <Box className="admin-menu-actions">
                      <Button
                        size="small"
                        startIcon={<EditOutlined />}
                        onClick={() => handleOpenDialog("menu", item)}
                        aria-label={`Edit ${item.name}`}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        startIcon={<DeleteOutlineRounded />}
                        onClick={() => handleDelete("menu", item)}
                        aria-label={`Delete ${item.name}`}
                      >
                        Delete
                      </Button>
                    </Box>
                  </Box>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      )}

      {currentTab === "reservations" && (
        <Box className="surface admin-panel">
          <Box className="admin-panel-heading">
            <Box>
              <Typography component="h2" className="admin-panel-title">
                Reservations
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {activeReservations} active · {reservations.length} total
              </Typography>
            </Box>
          </Box>

          <TableContainer className="admin-table-wrap">
            <Table aria-label="Reservations">
              <TableHead>
                <TableRow>
                  <TableCell>Guest</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Time</TableCell>
                  <TableCell>Table</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {reservationsLoading && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} />
                    </TableCell>
                  </TableRow>
                )}
                {reservations.map((reservation) => (
                  <TableRow key={reservation._id} hover>
                    <TableCell>
                      <Typography fontWeight={700} fontSize="0.84rem">
                        {reservation.customer_name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {reservation.customer_email}
                      </Typography>
                    </TableCell>
                    <TableCell>{formatDate(reservation.check_in_date)}</TableCell>
                    <TableCell>
                      {formatTime(reservation.check_in_time)} –{" "}
                      {formatTime(reservation.check_out_time)}
                    </TableCell>
                    <TableCell>{reservation.table_no}</TableCell>
                    <TableCell align="right">
                      {formatCurrency(reservation.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={reservation.status}
                        color={
                          reservation.status === "Confirmed"
                            ? "success"
                            : "default"
                        }
                        variant={
                          reservation.status === "Confirmed"
                            ? "filled"
                            : "outlined"
                        }
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Tooltip title="Cancel reservation">
                        <span>
                          <IconButton
                            color="warning"
                            disabled={reservation.status === "Cancelled"}
                            onClick={() => handleCancelReservation(reservation)}
                            aria-label={`Cancel reservation for ${reservation.customer_name}`}
                          >
                            <CancelOutlined />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Delete reservation">
                        <IconButton
                          color="error"
                          onClick={() => handleDelete("reservation", reservation)}
                          aria-label={`Delete reservation for ${reservation.customer_name}`}
                        >
                          <DeleteOutlineRounded />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {!reservationsLoading && reservations.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      No reservations yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {currentTab === "users" && (
        <Box className="surface admin-panel">
          <Box className="admin-panel-heading">
            <Box>
              <Typography component="h2" className="admin-panel-title">
                Guest accounts
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {guestUsers.length} guest{" "}
                {guestUsers.length === 1 ? "account" : "accounts"} ·{" "}
                {usersLoading
                  ? "loading"
                  : `${users.length - guestUsers.length} administrator${
                      users.length - guestUsers.length === 1 ? "" : "s"
                    }`}
              </Typography>
            </Box>
          </Box>

          <TableContainer className="admin-table-wrap">
            <Table aria-label="Guest users">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Joined</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {usersLoading && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                      <CircularProgress size={26} />
                    </TableCell>
                  </TableRow>
                )}
                {guestUsers.map((user) => (
                  <TableRow key={user._id} hover>
                    <TableCell>
                      <Typography fontWeight={700} fontSize="0.86rem">
                        {user.name}
                      </Typography>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      {user.createdAt ? formatDate(user.createdAt) : "—"}
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label="Guest" variant="outlined" />
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Delete guest account">
                        <IconButton
                          color="error"
                          onClick={() => handleDelete("user", user)}
                          aria-label={`Delete ${user.name}'s account`}
                        >
                          <DeleteOutlineRounded />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
                {!usersLoading && guestUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      No guest accounts yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
        aria-labelledby="admin-dialog-title"
      >
        <DialogTitle id="admin-dialog-title" sx={{ fontWeight: 800 }}>
          {selectedItem ? "Edit" : "Create"} {dialogType}
        </DialogTitle>
        <DialogContent dividers>
          <Box
            component="form"
            id="admin-resource-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            sx={{ pt: 1 }}
          >
            {dialogType === "table" && (
              <>
                <TextField
                  {...register("table_no", {
                    required: "Table number is required",
                    maxLength: { value: 20, message: "Maximum 20 characters" },
                  })}
                  label="Table number"
                  fullWidth
                  margin="normal"
                  error={Boolean(errors.table_no)}
                  helperText={errors.table_no?.message}
                />
                <TextField
                  {...register("seating_capacity", {
                    required: "Capacity is required",
                    min: { value: 1, message: "Minimum 1 guest" },
                    max: { value: 50, message: "Maximum 50 guests" },
                    valueAsNumber: true,
                  })}
                  label="Seating capacity"
                  type="number"
                  fullWidth
                  margin="normal"
                  inputProps={{ min: 1, max: 50, step: 1 }}
                  error={Boolean(errors.seating_capacity)}
                  helperText={errors.seating_capacity?.message}
                />
                <Controller
                  name="status"
                  control={control}
                  rules={{ required: "Status is required" }}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      select
                      label="Status"
                      fullWidth
                      margin="normal"
                      error={Boolean(fieldState.error)}
                      helperText={fieldState.error?.message}
                    >
                      <MenuItem value="Available">Available</MenuItem>
                      <MenuItem value="Booked">Booked</MenuItem>
                    </TextField>
                  )}
                />
              </>
            )}

            {dialogType === "menu" && (
              <>
                <TextField
                  {...register("name", {
                    required: "Item name is required",
                    minLength: { value: 2, message: "Use at least 2 characters" },
                    maxLength: { value: 100, message: "Maximum 100 characters" },
                  })}
                  label="Item name"
                  fullWidth
                  margin="normal"
                  error={Boolean(errors.name)}
                  helperText={errors.name?.message}
                />
                <TextField
                  {...register("description", {
                    required: "Description is required",
                    minLength: { value: 5, message: "Use at least 5 characters" },
                    maxLength: { value: 600, message: "Maximum 600 characters" },
                  })}
                  label="Description"
                  fullWidth
                  margin="normal"
                  multiline
                  rows={3}
                  error={Boolean(errors.description)}
                  helperText={errors.description?.message}
                />
                <Box className="admin-dialog-row">
                  <TextField
                    {...register("price", {
                      required: "Price is required",
                      min: { value: 0, message: "Price cannot be negative" },
                      max: { value: 10000, message: "Maximum price is 10000" },
                      valueAsNumber: true,
                    })}
                    label="Price (USD)"
                    type="number"
                    fullWidth
                    margin="normal"
                    inputProps={{ min: 0, max: 10000, step: "0.01" }}
                    error={Boolean(errors.price)}
                    helperText={errors.price?.message}
                  />
                  <Controller
                    name="category"
                    control={control}
                    rules={{ required: "Category is required" }}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        select
                        label="Category"
                        fullWidth
                        margin="normal"
                        error={Boolean(fieldState.error)}
                        helperText={fieldState.error?.message}
                      >
                        {menuCategories.map((category) => (
                          <MenuItem key={category} value={category}>
                            {category}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Box>
              </>
            )}

            <Box className="admin-upload">
              <input
                key={selectedItem?._id || "new"}
                {...register("image", {
                  validate: (files) => {
                    const file = files?.[0];
                    if (!selectedItem && !file) {
                      return "Please choose an image";
                    }
                    if (file && file.size > 5 * 1024 * 1024) {
                      return "Image must be smaller than 5 MB";
                    }
                    if (file && !file.type.startsWith("image/")) {
                      return "Please choose an image file";
                    }
                    return true;
                  },
                })}
                type="file"
                accept="image/*"
                id="admin-image-upload"
                className="sr-only"
              />
              <label htmlFor="admin-image-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<UploadFileOutlined />}
                >
                  {imagePreview ? "Change image" : "Upload image"}
                </Button>
              </label>
              <Typography variant="caption" color="text.secondary">
                JPG, PNG or WebP · up to 5 MB
              </Typography>
              {errors.image && (
                <Typography variant="caption" color="error" display="block">
                  {errors.image.message}
                </Typography>
              )}
              {imagePreview && (
                <Box
                  component="img"
                  src={imagePreview}
                  alt="Selected resource preview"
                  className="admin-upload-preview"
                />
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, pt: 2 }}>
          <Button onClick={handleCloseDialog} color="inherit" disabled={isSaving}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="admin-resource-form"
            variant="contained"
            disabled={isSaving}
            startIcon={
              isSaving ? <CircularProgress size={16} color="inherit" /> : null
            }
          >
            {isSaving
              ? "Saving…"
              : selectedItem
              ? "Save changes"
              : `Create ${dialogType}`}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminUserProfile;
