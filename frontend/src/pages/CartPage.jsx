import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";
import {
  Box,
  Button,
  Divider,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import {
  AddRounded,
  ArrowForwardRounded,
  DeleteOutlineRounded,
  RemoveRounded,
  ShoppingBagOutlined,
} from "../components/Icons";
import {
  removeFromCart,
  updateQuantity,
} from "../Slice/cartSlice";
import { calculateItemsPrice } from "../utils/cartUtils";
import { formatCurrency } from "../utils/formatFunction";
import { getOptimizedImageUrl } from "../utils/image";
import "./cartPage.css";

const CartPage = () => {
  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.cart);
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = calculateItemsPrice(cartItems);

  const changeQuantity = (item, nextQuantity) => {
    dispatch(updateQuantity({ id: item._id, quantity: nextQuantity }));
  };

  return (
    <Box component="section" className="page cart-page">
      <Box className="page-header">
        <Typography className="section-kicker">Your order</Typography>
        <Typography component="h1" className="section-title">
          Your order, ready when you are.
        </Typography>
        <Typography className="section-lead">
          Adjust quantities before choosing your table. We will confirm the
          final total, including the table fee and tax, at checkout.
        </Typography>
      </Box>

      {cartItems.length === 0 ? (
        <Box className="surface empty-state">
          <ShoppingBagOutlined />
          <h3>Your order is empty</h3>
          <p>
            Start with something from the kitchen, then add it to your table
            booking.
          </p>
          <Button
            component={RouterLink}
            to="/menu"
            variant="contained"
            startIcon={<ArrowForwardRounded />}
          >
            Browse the menu
          </Button>
        </Box>
      ) : (
        <Box className="cart-layout">
          <Box className="surface cart-list">
            {cartItems.map((item, index) => (
              <Box
                component="article"
                key={item._id}
                className="cart-item"
                sx={{
                  borderBottom:
                    index === cartItems.length - 1 ? "none" : "1px solid",
                }}
              >
                <Box
                  component="img"
                  src={getOptimizedImageUrl(item.picture, 320)}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="cart-item-image"
                />
                <Box className="cart-item-info">
                  <Typography className="cart-item-category">
                    {item.category || "Menu item"}
                  </Typography>
                  <Typography component="h2" className="cart-item-title">
                    {item.name}
                  </Typography>
                  <Typography className="cart-item-unit-price">
                    {formatCurrency(item.price)} each
                  </Typography>
                </Box>

                <Stack
                  direction="row"
                  alignItems="center"
                  className="quantity-control"
                  aria-label={`Quantity for ${item.name}`}
                >
                  <IconButton
                    size="small"
                    onClick={() => changeQuantity(item, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    aria-label={`Decrease ${item.name} quantity`}
                  >
                    <RemoveRounded fontSize="small" />
                  </IconButton>
                  <Typography aria-live="polite" fontWeight={800} minWidth={22} textAlign="center">
                    {item.quantity}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => changeQuantity(item, item.quantity + 1)}
                    disabled={item.quantity >= 20}
                    aria-label={`Increase ${item.name} quantity`}
                  >
                    <AddRounded fontSize="small" />
                  </IconButton>
                </Stack>

                <Typography className="cart-item-total">
                  {formatCurrency(item.price * item.quantity)}
                </Typography>

                <IconButton
                  color="error"
                  onClick={() => dispatch(removeFromCart(item._id))}
                  aria-label={`Remove ${item.name} from cart`}
                  className="cart-remove"
                >
                  <DeleteOutlineRounded />
                </IconButton>
              </Box>
            ))}
          </Box>

          <Box component="aside" className="surface cart-summary">
            <Typography component="h2" className="cart-summary-title">
              Order summary
            </Typography>
            <Stack spacing={1.4} sx={{ mt: 2.5 }}>
              <Box className="summary-row">
                <span>Items ({itemCount})</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </Box>
              <Box className="summary-row">
                <span>Table reservation</span>
                <span className="muted">Added at checkout</span>
              </Box>
              <Box className="summary-row">
                <span>Tax</span>
                <span className="muted">Calculated at checkout</span>
              </Box>
            </Stack>
            <Divider sx={{ my: 2.5 }} />
            <Box className="summary-row summary-total">
              <span>Food total</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </Box>
            <Button
              component={RouterLink}
              to="/information"
              variant="contained"
              size="large"
              fullWidth
              endIcon={<ArrowForwardRounded />}
              sx={{ mt: 3 }}
            >
              Choose date & table
            </Button>
            <Button
              component={RouterLink}
              to="/menu"
              color="inherit"
              fullWidth
              sx={{ mt: 1 }}
            >
              Keep browsing
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default CartPage;
