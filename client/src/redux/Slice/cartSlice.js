import { createSlice } from "@reduxjs/toolkit";
import { toast } from "react-toastify";

// Helper to load cart from localStorage
const loadCartFromStorage = () => {
  try {
    const raw = localStorage.getItem("foodhub_cart");
    if (!raw) return { cartItems: [], totalAmount: 0 };
    const parsed = JSON.parse(raw);
    return {
      cartItems: Array.isArray(parsed.cartItems) ? parsed.cartItems : [],
      totalAmount: typeof parsed.totalAmount === "number" ? parsed.totalAmount : 0,
    };
  } catch (err) {
    console.error("Failed to load cart from localStorage:", err);
    return { cartItems: [], totalAmount: 0 };
  }
};

// Helper to save cart to localStorage
const saveCartToStorage = (state) => {
  try {
    localStorage.setItem(
      "foodhub_cart",
      JSON.stringify({
        cartItems: state.cartItems,
        totalAmount: state.totalAmount,
      })
    );
  } catch (err) {
    console.error("Failed to save cart to localStorage:", err);
  }
};

const initialState = loadCartFromStorage();

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const itemIndex = state.cartItems.findIndex((item) => item._id === action.payload._id);

      if (itemIndex >= 0) {
        state.cartItems[itemIndex].quantity += action.payload.quantity || 1;
      } else {
        state.cartItems.push({
          ...action.payload,
          quantity: action.payload.quantity || 1,
        });
      }
      state.totalAmount = state.cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      saveCartToStorage(state);
      toast.success(`${action.payload.name} added to cart!`, { position: "top-right" });
    },
    replaceCartAndAdd: (state, action) => {
      state.cartItems = [{
        ...action.payload,
        quantity: action.payload.quantity || 1,
      }];
      state.totalAmount = action.payload.price * (action.payload.quantity || 1);
      saveCartToStorage(state);
      toast.success(`Cart updated with ${action.payload.name}!`, { position: "top-right" });
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((item) => item._id !== action.payload);
      state.totalAmount = state.cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      saveCartToStorage(state);
    },
    increaseQuantity: (state, action) => {
      const item = state.cartItems.find((item) => item._id === action.payload);
      if (item) {
        item.quantity += 1;
        state.totalAmount += item.price;
        saveCartToStorage(state);
      }
    },
    decreaseQuantity: (state, action) => {
      const item = state.cartItems.find((item) => item._id === action.payload);
      if (item && item.quantity > 1) {
        item.quantity -= 1;
        state.totalAmount -= item.price;
        saveCartToStorage(state);
      }
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.totalAmount = 0;
      saveCartToStorage(state);
    },
  },
});

export const {
  addToCart,
  replaceCartAndAdd,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
