import reducer, {
  addToCart,
  clearCartItems,
  removeFromCart,
  updateQuantity,
} from "./cartSlice";

const dish = {
  _id: "dish-1",
  name: "Roast Chicken",
  description: "Crisp skin and herbs",
  price: 16.99,
  picture: "https://example.com/chicken.jpg",
  category: "Entrees",
  quantity: 1,
};

describe("cart reducer", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("adds a new item and increments an existing item", () => {
    let state = reducer(undefined, { type: "init" });
    state = reducer(state, addToCart(dish));
    expect(state.cartItems).toHaveLength(1);
    expect(state.cartItems[0].quantity).toBe(1);

    state = reducer(state, addToCart(dish));
    expect(state.cartItems).toHaveLength(1);
    expect(state.cartItems[0].quantity).toBe(2);
    expect(state.itemsPrice).toBe("33.98");
  });

  test("clamps quantity updates between 1 and 20", () => {
    let state = reducer(undefined, addToCart(dish));
    state = reducer(state, updateQuantity({ id: dish._id, quantity: 0 }));
    expect(state.cartItems[0].quantity).toBe(1);

    state = reducer(state, updateQuantity({ id: dish._id, quantity: 500 }));
    expect(state.cartItems[0].quantity).toBe(20);
  });

  test("removes items and clears the full booking draft", () => {
    let state = reducer(undefined, addToCart(dish));
    state = reducer(state, removeFromCart(dish._id));
    expect(state.cartItems).toEqual([]);

    state = reducer(state, addToCart(dish));
    state = reducer(state, clearCartItems());
    expect(state.cartItems).toEqual([]);
    expect(state.bookingInformation).toEqual({});
    expect(state.selectedTable).toBeNull();
  });
});
