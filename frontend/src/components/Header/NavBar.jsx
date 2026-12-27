import { useState } from "react";
import { useSelector } from "react-redux";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AdminPanelSettingsOutlined,
  BookOnlineOutlined,
  CloseRounded,
  HomeOutlined,
  LogoutRounded,
  MenuRounded,
  PersonOutlineRounded,
  ReceiptLongOutlined,
  RestaurantMenuRounded,
  ShoppingBagOutlined,
  TableRestaurantOutlined,
} from "../Icons";
import "./nav.css";

const publicLinks = [
  { label: "Home", to: "/", icon: <HomeOutlined /> },
  { label: "Menu", to: "/menu", icon: <RestaurantMenuRounded /> },
  { label: "Tables", to: "/tables", icon: <TableRestaurantOutlined /> },
];

const NavBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );
  const navLinks = userInfo
    ? [
        ...publicLinks,
        { label: "Bookings", to: "/bookings", icon: <BookOnlineOutlined /> },
      ]
    : publicLinks;

  const isActive = (to) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  const closeDrawer = () => setDrawerOpen(false);

  const logoutHandler = () => {
    setUserMenuAnchor(null);
    closeDrawer();
    // Leave protected pages before clearing auth so their guard cannot redirect to login.
    navigate("/logout");
  };

  return (
    <AppBar position="sticky" className="site-header" elevation={0}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 68, md: 78 } }}>
          <Box
            component={RouterLink}
            to="/"
            className="brand"
            aria-label="Culinary Connect home"
          >
            <Box component="span" className="brand-mark" aria-hidden="true">
              C
            </Box>
            <Box>
              <Typography component="span" className="brand-name">
                Culinary Connect
              </Typography>
              <Typography component="span" className="brand-tagline">
                Seasonal kitchen & table
              </Typography>
            </Box>
          </Box>

          <Box component="nav" aria-label="Primary" className="desktop-nav">
            {navLinks.map((link) => (
              <Button
                key={link.to}
                component={RouterLink}
                to={link.to}
                className={`nav-link${isActive(link.to) ? " active" : ""}`}
              >
                {link.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Stack direction="row" spacing={0.75} alignItems="center">
            {userInfo && (
              <Tooltip title="View your cart">
                <IconButton
                  component={RouterLink}
                  to="/cart"
                  aria-label={`Cart with ${cartCount} items`}
                  className="header-icon-button"
                >
                  <Badge badgeContent={cartCount} color="primary" max={99}>
                    <ShoppingBagOutlined />
                  </Badge>
                </IconButton>
              </Tooltip>
            )}

            {userInfo ? (
              <>
                <Button
                  onClick={(event) => setUserMenuAnchor(event.currentTarget)}
                  className="account-button"
                  aria-label="Open account menu"
                  aria-controls={userMenuAnchor ? "account-menu" : undefined}
                  aria-haspopup="true"
                  aria-expanded={userMenuAnchor ? "true" : undefined}
                >
                  <Avatar className="account-avatar">
                    {userInfo.name?.charAt(0).toUpperCase() || "U"}
                  </Avatar>
                  <Box
                    component="span"
                    sx={{
                      display: { xs: "none", lg: "block" },
                      textAlign: "left",
                      lineHeight: 1.2,
                    }}
                  >
                    <Typography component="span" fontSize="0.8rem" fontWeight={700}>
                      {userInfo.name?.split(" ")[0] || "Account"}
                    </Typography>
                    <Typography
                      component="span"
                      display="block"
                      fontSize="0.68rem"
                      color="text.secondary"
                    >
                      {userInfo.isAdmin ? "Administrator" : "Guest"}
                    </Typography>
                  </Box>
                </Button>
                <Menu
                  id="account-menu"
                  anchorEl={userMenuAnchor}
                  open={Boolean(userMenuAnchor)}
                  onClose={() => setUserMenuAnchor(null)}
                  transformOrigin={{ horizontal: "right", vertical: "top" }}
                  anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                  slotProps={{
                    paper: {
                      sx: {
                        mt: 1.5,
                        minWidth: 230,
                        p: 1,
                        border: "1px solid rgba(32,36,31,.12)",
                        boxShadow: "0 18px 45px rgba(45,37,26,.14)",
                      },
                    },
                  }}
                >
                  <Box sx={{ px: 1.5, py: 1 }}>
                    <Typography fontWeight={800} noWrap>
                      {userInfo.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {userInfo.email}
                    </Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <MenuItem
                    component={RouterLink}
                    to={userInfo.isAdmin ? "/adminprofile" : "/profile"}
                    onClick={() => setUserMenuAnchor(null)}
                  >
                    <ListItemIcon>
                      {userInfo.isAdmin ? (
                        <AdminPanelSettingsOutlined fontSize="small" />
                      ) : (
                        <PersonOutlineRounded fontSize="small" />
                      )}
                    </ListItemIcon>
                    {userInfo.isAdmin ? "Admin dashboard" : "My profile"}
                  </MenuItem>
                  <MenuItem
                    component={RouterLink}
                    to="/bookings"
                    onClick={() => setUserMenuAnchor(null)}
                  >
                    <ListItemIcon>
                      <ReceiptLongOutlined fontSize="small" />
                    </ListItemIcon>
                    My bookings
                  </MenuItem>
                  <MenuItem onClick={logoutHandler} sx={{ color: "error.main" }}>
                    <ListItemIcon sx={{ color: "inherit" }}>
                      <LogoutRounded fontSize="small" />
                    </ListItemIcon>
                    Sign out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Stack
                direction="row"
                spacing={1}
                sx={{ display: { xs: "none", sm: "flex" } }}
              >
                <Button component={RouterLink} to="/login" color="inherit">
                  Sign in
                </Button>
                <Button
                  component={RouterLink}
                  to="/register"
                  variant="contained"
                >
                  Reserve a table
                </Button>
              </Stack>
            )}

            <IconButton
              className="header-icon-button mobile-menu-button"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuRounded />
            </IconButton>
          </Stack>
        </Toolbar>
      </Container>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={closeDrawer}
        PaperProps={{ sx: { width: "min(340px, 88vw)", p: 2.5 } }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 2,
          }}
        >
          <Typography className="brand-name">Culinary Connect</Typography>
          <IconButton onClick={closeDrawer} aria-label="Close navigation menu">
            <CloseRounded />
          </IconButton>
        </Box>
        <Divider />
        <List sx={{ py: 2 }}>
          {navLinks.map((link) => (
            <ListItemButton
              key={link.to}
              component={RouterLink}
              to={link.to}
              selected={isActive(link.to)}
              onClick={closeDrawer}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>{link.icon}</ListItemIcon>
              <ListItemText primary={link.label} />
            </ListItemButton>
          ))}
          {userInfo && (
            <ListItemButton
              component={RouterLink}
              to="/cart"
              selected={isActive("/cart")}
              onClick={closeDrawer}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>
                <ShoppingBagOutlined />
              </ListItemIcon>
              <ListItemText primary={`Cart (${cartCount})`} />
            </ListItemButton>
          )}
        </List>
        <Box sx={{ mt: "auto", pt: 2, borderTop: "1px solid", borderColor: "divider" }}>
          {userInfo ? (
            <Stack spacing={1.25}>
              <Button
                component={RouterLink}
                to={userInfo.isAdmin ? "/adminprofile" : "/profile"}
                variant="outlined"
                onClick={closeDrawer}
                fullWidth
              >
                {userInfo.isAdmin ? "Admin dashboard" : "My profile"}
              </Button>
              <Button color="error" onClick={logoutHandler} fullWidth>
                Sign out
              </Button>
            </Stack>
          ) : (
            <Stack spacing={1.25}>
              <Button
                component={RouterLink}
                to="/login"
                variant="outlined"
                onClick={closeDrawer}
                fullWidth
              >
                Sign in
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                variant="contained"
                onClick={closeDrawer}
                fullWidth
              >
                Create an account
              </Button>
            </Stack>
          )}
        </Box>
      </Drawer>
    </AppBar>
  );
};

export default NavBar;
