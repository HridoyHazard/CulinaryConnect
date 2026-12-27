import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Card, Chip, Typography } from "@mui/material";
import { AddShoppingBagRounded } from "../Icons";
import { toast } from "react-toastify";
import { addToCart } from "../../Slice/cartSlice";
import { formatCurrency } from "../../utils/formatFunction";
import { getImageSrcSet, getOptimizedImageUrl } from "../../utils/image";
import "./menucard.css";

const MenuItem = ({ item }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);

  const cartItem = cartItems.find((entry) => entry._id === item._id);

  const addToCartHandler = () => {
    if (!userInfo) {
      toast.info("Sign in to start your order");
      const redirect = encodeURIComponent(`${location.pathname}${location.search}`);
      navigate(`/login?redirect=${redirect}`);
      return;
    }

    dispatch(addToCart(item));
    toast.success(`${item.name} added to your order`);
  };

  return (
    <Card component="article" className="menu-item-card">
      <Box className="menu-item-media">
        <img
          src={getOptimizedImageUrl(item.picture, 720)}
          srcSet={getImageSrcSet(item.picture)}
          sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 360px"
          alt={item.name}
          loading="lazy"
          decoding="async"
        />
        {item.category && (
          <Chip
            label={item.category}
            size="small"
            className="menu-item-category"
          />
        )}
      </Box>

      <Box className="menu-item-body">
        <Box className="menu-item-heading">
          <Typography component="h3" className="menu-item-title">
            {item.name}
          </Typography>
          <Typography component="p" className="menu-item-price">
            {formatCurrency(item.price)}
          </Typography>
        </Box>
        <Typography component="p" className="menu-item-description">
          {item.description}
        </Typography>
        <Button
          variant="contained"
          fullWidth
          startIcon={<AddShoppingBagRounded />}
          onClick={addToCartHandler}
          aria-label={`Add ${item.name} to cart`}
          sx={{ mt: "auto" }}
        >
          {cartItem ? `Add another · ${cartItem.quantity} in cart` : "Add to cart"}
        </Button>
      </Box>
    </Card>
  );
};

export default MenuItem;
