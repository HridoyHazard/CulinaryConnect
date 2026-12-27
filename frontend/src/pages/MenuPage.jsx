import { useDeferredValue, useMemo, useState } from "react";
import {
  Box,
  Button,
  InputAdornment,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";
import { RestaurantMenuRounded, SearchRounded } from "../components/Icons";
import MenuItem from "../components/MenuCard/MenuItem";
import { useGetMenuQuery } from "../Slice/menuSlice";
import "./menuPage.css";

const categoryOrder = [
  "Breakfast",
  "Appetizers",
  "Entrees",
  "Salads",
  "Pasta",
  "Desserts",
  "Beverages",
];

const MenuPage = () => {
  const { data: menu = [], isLoading, isError, refetch } = useGetMenuQuery();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const categories = useMemo(() => {
    const available = new Set(menu.map((item) => item.category));
    return [
      "All",
      ...categoryOrder.filter((category) => available.has(category)),
      ...Array.from(available).filter(
        (category) => !categoryOrder.includes(category)
      ),
    ];
  }, [menu]);

  const filteredMenu = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    return menu.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [deferredSearch, menu, selectedCategory]);

  const clearFilters = () => {
    setSelectedCategory("All");
    setSearch("");
  };

  return (
    <Box component="section" className="page menu-page">
      <Box className="page-header">
        <Typography className="section-kicker">The menu</Typography>
        <Typography component="h1" className="section-title">
          Find your next favourite.
        </Typography>
        <Typography className="section-lead">
          Browse the full kitchen menu, filter by course, or search for a dish
          by name. Add favourites to your order and they will be waiting when
          you book a table.
        </Typography>
      </Box>

      {!isError && (
        <Box className="menu-toolbar" aria-label="Menu filters">
          <TextField
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search dishes or ingredients"
            size="small"
            className="menu-search"
            inputProps={{ "aria-label": "Search the menu" }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded />
                </InputAdornment>
              ),
            }}
          />
          <Box className="category-filter" role="group" aria-label="Menu categories">
            {categories.map((category) => (
              <Button
                key={category}
                size="small"
                variant={selectedCategory === category ? "contained" : "outlined"}
                color={selectedCategory === category ? "primary" : "inherit"}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={selectedCategory === category}
              >
                {category}
              </Button>
            ))}
          </Box>
        </Box>
      )}

      {isLoading && (
        <Box className="menu-page-grid" aria-label="Loading menu">
          {Array.from({ length: 6 }).map((_, index) => (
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

      {!isLoading && !isError && (
        <>
          <Typography className="menu-result-count" aria-live="polite">
            {filteredMenu.length}{" "}
            {filteredMenu.length === 1 ? "dish" : "dishes"}
            {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
          </Typography>

          {filteredMenu.length ? (
            <Box className="menu-page-grid">
              {filteredMenu.map((item) => (
                <MenuItem key={item._id} item={item} />
              ))}
            </Box>
          ) : (
            <Box className="surface empty-state">
              <RestaurantMenuRounded />
              <h3>No dishes match those filters</h3>
              <p>
                Try a different category or clear your search to see the full
                menu.
              </p>
              <Button variant="outlined" onClick={clearFilters}>
                Clear filters
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default MenuPage;
