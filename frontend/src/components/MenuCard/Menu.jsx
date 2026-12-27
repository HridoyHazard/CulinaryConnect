import { useMemo } from "react";
import {
  Box,
  Button,
  Container,
  Skeleton,
  Typography,
} from "@mui/material";
import { ArrowForwardRounded, RestaurantMenuRounded } from "../Icons";
import { Link as RouterLink } from "react-router-dom";
import { useGetMenuQuery } from "../../Slice/menuSlice";
import MenuItem from "./MenuItem";

const categoryOrder = [
  "Entrees",
  "Salads",
  "Breakfast",
  "Appetizers",
  "Beverages",
  "Desserts",
  "Pasta",
];

const selectFeaturedItems = (menu = []) => {
  const selected = [];
  const used = new Set();

  for (const category of categoryOrder) {
    const candidate = menu.find(
      (item) => item.category === category && !used.has(item._id)
    );
    if (candidate) {
      selected.push(candidate);
      used.add(candidate._id);
    }
    if (selected.length === 3) return selected;
  }

  for (const item of menu) {
    if (!used.has(item._id)) {
      selected.push(item);
      used.add(item._id);
    }
    if (selected.length === 3) break;
  }

  return selected;
};

const Menu = () => {
  const { data: menu = [], isLoading, isError, refetch } = useGetMenuQuery();
  const featuredItems = useMemo(() => selectFeaturedItems(menu), [menu]);

  return (
    <Box component="section" id="menu-preview" className="featured-section">
      <Container maxWidth="lg">
        <Box className="featured-heading">
          <Box>
            <Typography className="section-kicker">From the kitchen</Typography>
            <Typography component="h2" className="section-title">
              A menu built for sharing.
            </Typography>
            <Typography className="section-lead">
              Familiar comfort, brighter flavours, and a few house favourites
              worth coming back for.
            </Typography>
          </Box>
          <Button
            component={RouterLink}
            to="/menu"
            variant="outlined"
            endIcon={<ArrowForwardRounded />}
            sx={{ flexShrink: 0 }}
          >
            View full menu
          </Button>
        </Box>

        {isLoading && (
          <Box className="featured-grid" aria-label="Loading menu">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton
                key={index}
                variant="rounded"
                height={420}
                sx={{ borderRadius: 4 }}
              />
            ))}
          </Box>
        )}

        {isError && (
          <Box className="surface empty-state">
            <RestaurantMenuRounded />
            <h3>We could not load the menu</h3>
            <p>Check your connection and try again in a moment.</p>
            <Button variant="contained" onClick={refetch}>
              Try again
            </Button>
          </Box>
        )}

        {!isLoading && !isError && featuredItems.length === 0 && (
          <Box className="surface empty-state">
            <RestaurantMenuRounded />
            <h3>New dishes are on the way</h3>
            <p>Our kitchen is refreshing the menu. Please check back shortly.</p>
          </Box>
        )}

        {!isLoading && !isError && featuredItems.length > 0 && (
          <Box className="featured-grid">
            {featuredItems.map((item) => (
              <MenuItem key={item._id} item={item} />
            ))}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default Menu;
