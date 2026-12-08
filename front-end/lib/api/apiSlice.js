import { createApi, fetchBaseQuery, retry } from "@reduxjs/toolkit/query/react";

const isProduction = process.env.NODE_ENV === "production";
const BASE_URL = isProduction
  ? process.env.NEXT_PUBLIC_API_URL
  : "http://localhost:5000";

// Retry only network / 5xx failures, never client errors (4xx) like bad
// credentials or validation problems. Up to 3 retries with backoff.
const baseQuery = retry(
  async (args, api, extraOptions) => {
    const result = await fetchBaseQuery({
      baseUrl: BASE_URL,
      credentials: "include", // httpOnly JWT cookie
    })(args, api, extraOptions);

    const status = result.error?.status;
    if (typeof status === "number" && status >= 400 && status < 500) {
      retry.fail(result.error);
    }
    return result;
  },
  { maxRetries: 3 },
);

// Components previously received a plain message string from rejectWithValue.
const toMessage = (err) =>
  err?.data?.message ||
  (err?.status === "FETCH_ERROR" ? "Network error. Please try again." : null) ||
  err?.error ||
  "Something went wrong";

const FIVE_MIN = 300;
const ONE_HOUR = 3600;

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: ["Cart", "Orders", "Address", "Order", "Reviews", "Product", "Wishlist"],
  // Cached data is served instantly. No refetch on tab focus (it re-requested
  // every product list each time the user switched tabs); only after reconnect.
  keepUnusedDataFor: FIVE_MIN,
  refetchOnReconnect: true,
  // If cached data is older than 60s when a component mounts, refetch so edits
  // made to products elsewhere (admin, other tabs) show up without a hard reload.
  refetchOnMountOrArgChange: 60,
  refetchOnFocus: false,
  endpoints: (builder) => ({
    // ---------------- Products ----------------
    getProducts: builder.query({
      query: ({ page, order } = {}) => {
        let url = "/api/product/getproducts";
        if (page) {
          url += `?page=${page}`;
          if (order) url += `&sort=price&order=${order}`;
        }
        return url;
      },
      providesTags: ["Product"],
      transformErrorResponse: toMessage,
    }),
    getTagProducts: builder.query({
      query: (tag) => `/api/product/tags?tags=${encodeURIComponent(tag)}`,
      keepUnusedDataFor: FIVE_MIN,
      providesTags: ["Product"],
      transformErrorResponse: toMessage,
    }),
    getProductCount: builder.query({
      query: ({ count, category } = {}) => {
        let url = "/api/product/getProductCount";
        if (count && category) {
          url += `?countCategory=${count}&category=${encodeURIComponent(category)}`;
        }
        return url;
      },
      providesTags: ["Product"],
      transformErrorResponse: toMessage,
    }),
    getCategories: builder.query({
      query: () => "/api/product/",
      keepUnusedDataFor: FIVE_MIN,
      providesTags: ["Product"],
      transformErrorResponse: toMessage,
    }),
    getFilterCategory: builder.query({
      query: ({ page, category, sort, order }) => {
        let url = `/api/product/getFilterCategory?page=${page}&category=${encodeURIComponent(category)}`;
        if (sort && order) url += `&sort=true&order=${order}`;
        return url;
      },
      providesTags: ["Product"],
      transformErrorResponse: toMessage,
    }),
    getProductDetail: builder.query({
      query: (id) => `/api/product/getProductDetail/${id}`,
      providesTags: ["Product"],
      transformErrorResponse: toMessage,
    }),
    getShopProducts: builder.query({
      query: (p = {}) => {
        const qs = new URLSearchParams();
        Object.entries(p).forEach(([k, v]) => {
          if (v !== undefined && v !== null && v !== "") qs.set(k, v);
        });
        return `/api/product/shop?${qs.toString()}`;
      },
      providesTags: ["Product"],
      transformErrorResponse: toMessage,
    }),
    // ---------------- Reviews ----------------
    getReviews: builder.query({
      query: ({ id, page = 1, sort = "recent" }) =>
        `/api/product/${id}/reviews?page=${page}&sort=${sort}`,
      providesTags: (r, e, { id }) => [{ type: "Reviews", id }],
      transformErrorResponse: toMessage,
    }),
    // Heartbeat for the live "people viewing" count (no cache tags on purpose).
    viewingHeartbeat: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/api/product/${id}/viewing`, method: "POST", body }),
    }),
    saveReview: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/api/product/${id}/reviews`, method: "POST", body }),
      invalidatesTags: (r, e, { id }) => [{ type: "Reviews", id }, "Product"],
      transformErrorResponse: toMessage,
    }),
    deleteReview: builder.mutation({
      query: ({ id }) => ({ url: `/api/product/${id}/reviews`, method: "DELETE" }),
      invalidatesTags: (r, e, { id }) => [{ type: "Reviews", id }, "Product"],
      transformErrorResponse: toMessage,
    }),
    toggleHelpful: builder.mutation({
      query: ({ id, reviewId }) => ({
        url: `/api/product/${id}/reviews/helpful/${reviewId}`,
        method: "POST",
      }),
      invalidatesTags: (r, e, { id }) => [{ type: "Reviews", id }, "Product"],
      transformErrorResponse: toMessage,
    }),
    searchProducts: builder.query({
      query: (q) => `/api/product/search/?q=${encodeURIComponent(q)}`,
      keepUnusedDataFor: 60,
      providesTags: ["Product"],
      transformErrorResponse: toMessage,
    }),

    // ---------------- Cart ----------------
    getCart: builder.query({
      query: () => "/api/cart/",
      providesTags: ["Cart"],
      transformErrorResponse: toMessage,
    }),
    addCartItem: builder.mutation({
      query: (item) => ({ url: "/api/cart/add", method: "POST", body: item }),
      invalidatesTags: ["Cart"],
      transformErrorResponse: toMessage,
    }),
    updateCartItem: builder.mutation({
      query: (body) => ({ url: "/api/cart/update", method: "PUT", body }),
      // Optimistic quantity change; rolled back automatically on failure.
      async onQueryStarted({ productId, quantity, size = null }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          apiSlice.util.updateQueryData("getCart", undefined, (draft) => {
            const item = draft?.cart?.items?.find(
              (i) => i.productId === productId && (i.size || null) === size,
            );
            if (item) item.quantity = quantity;
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ["Cart"],
      transformErrorResponse: toMessage,
    }),
    removeCartItem: builder.mutation({
      // accepts an id, or { productId, size } for sized items
      query: (arg) => {
        const { productId, size } = typeof arg === "object" ? arg : { productId: arg };
        return {
          url: `/api/cart/remove/${productId}${size ? `?size=${encodeURIComponent(size)}` : ""}`,
          method: "DELETE",
        };
      },
      invalidatesTags: ["Cart"],
      transformErrorResponse: toMessage,
    }),

    // ---------------- Orders ----------------
    getMyOrders: builder.query({
      query: ({ page = 1, limit = 5, status = "All" } = {}) =>
        `/api/order/my-orders?page=${page}&limit=${limit}&status=${encodeURIComponent(status)}`,
      providesTags: ["Orders"],
      transformErrorResponse: toMessage,
    }),
    getOrderAddresses: builder.query({
      query: () => "/api/order/my-order-address",
      providesTags: ["Address"],
      transformErrorResponse: toMessage,
    }),
    trackOrder: builder.query({
      query: (id) => `/api/order/${id}`,
      // The user may search by the short id, but cancel invalidates by the
      // full _id, so tag the result with both or the page never refreshes.
      providesTags: (r, e, id) => [{ type: "Order", id }, ...(r?._id ? [{ type: "Order", id: r._id }] : [])],
      transformErrorResponse: toMessage,
    }),
    buyNow: builder.query({
      query: ({ id, qty, size }) =>
        `/api/order/buy-now?productId=${id}&quantity=${qty}${size ? `&size=${encodeURIComponent(size)}` : ""}`,
      keepUnusedDataFor: 0,
      transformErrorResponse: toMessage,
    }),
    createOrder: builder.mutation({
      query: (orderData) => ({
        url: `/api/order/create?mode=${orderData.mode}`,
        method: "POST",
        body: orderData,
      }),
      // Cart is invalidated from the success page so the checkout screen
      // does not blank out while the confirmation animation plays.
      invalidatesTags: ["Orders", "Address", "Product"], // stock changed
      transformErrorResponse: toMessage,
    }),
    cancelOrder: builder.mutation({
      query: (id) => ({ url: `/api/order/cancel/${id}`, method: "PUT" }),
      invalidatesTags: (r, e, id) => ["Orders", { type: "Order", id }, "Product"],
      transformErrorResponse: toMessage,
    }),

    // ---------------- Coupons ----------------
    // Preview only; the coupon is redeemed when the order is placed.
    applyCoupon: builder.mutation({
      query: (body) => ({ url: "/api/coupon/apply", method: "POST", body }),
      transformErrorResponse: toMessage,
    }),

    // ---------------- Auth ----------------
    login: builder.mutation({
      query: (body) => ({ url: "/api/account/login", method: "POST", body }),
      // the cached cart / wishlist belong to the guest session: reload as the user
      invalidatesTags: ["Cart", "Orders", "Address", "Wishlist"],
      transformErrorResponse: toMessage,
    }),
    signUp: builder.mutation({
      query: (body) => ({ url: "/api/account/register", method: "POST", body }),
      transformErrorResponse: toMessage,
    }),
    verifyOtp: builder.mutation({
      query: (body) => ({ url: "/api/verify_otp", method: "POST", body }),
      transformErrorResponse: toMessage,
    }),
    sendContactMessage: builder.mutation({
      query: (body) => ({ url: "/api/contact", method: "POST", body }),
      transformErrorResponse: toMessage,
    }),
    subscribeNewsletter: builder.mutation({
      query: (body) => ({ url: "/api/newsletter", method: "POST", body }),
      transformErrorResponse: toMessage,
    }),
    resendOtp: builder.mutation({
      query: (body) => ({
        url: "/api/account/resend-otp",
        method: "POST",
        body,
      }),
      transformErrorResponse: toMessage,
    }),
    // ---------------- Wishlist (signed-in users, stored in the DB) ----------------
    getWishlist: builder.query({
      query: () => "/api/wishlist",
      providesTags: ["Wishlist"],
    }),
    addWishlist: builder.mutation({
      query: (product) => ({ url: "/api/wishlist/add", method: "POST", body: { productId: product._id } }),
      async onQueryStarted(product, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          apiSlice.util.updateQueryData("getWishlist", undefined, (d) => {
            if (!d.items.some((i) => i._id === product._id)) d.items.unshift(product);
          }),
        );
        try { await queryFulfilled; } catch { patch.undo(); }
      },
    }),
    removeWishlist: builder.mutation({
      query: (id) => ({ url: `/api/wishlist/${id}`, method: "DELETE" }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          apiSlice.util.updateQueryData("getWishlist", undefined, (d) => {
            d.items = d.items.filter((i) => i._id !== id);
          }),
        );
        try { await queryFulfilled; } catch { patch.undo(); }
      },
    }),
    clearWishlistServer: builder.mutation({
      query: () => ({ url: "/api/wishlist", method: "DELETE" }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          apiSlice.util.updateQueryData("getWishlist", undefined, (d) => { d.items = []; }),
        );
        try { await queryFulfilled; } catch { patch.undo(); }
      },
    }),
    syncWishlist: builder.mutation({
      query: (ids) => ({ url: "/api/wishlist/sync", method: "POST", body: { ids } }),
      invalidatesTags: ["Wishlist"],
    }),
    getDeleteCheck: builder.query({
      query: () => "/api/account/delete-check",
      keepUnusedDataFor: 0,
      transformErrorResponse: toMessage,
    }),
    sendDeleteCode: builder.mutation({
      query: () => ({ url: "/api/account/delete-code", method: "POST" }),
      transformErrorResponse: toMessage,
    }),
    deleteAccount: builder.mutation({
      query: (body) => ({ url: "/api/account", method: "DELETE", body }),
      // everything cached belonged to the deleted user
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(apiSlice.util.resetApiState());
        } catch {}
      },
      transformErrorResponse: toMessage,
    }),
    logout: builder.mutation({
      query: () => "/api/account/logout",
      // Drop all cached user-specific data on logout.
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(apiSlice.util.resetApiState());
        }
      },
      transformErrorResponse: toMessage,
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetTagProductsQuery,
  useGetProductCountQuery,
  useGetCategoriesQuery,
  useGetFilterCategoryQuery,
  useGetProductDetailQuery,
  useSearchProductsQuery,
  useGetReviewsQuery,
  useViewingHeartbeatMutation,
  useSaveReviewMutation,
  useDeleteReviewMutation,
  useToggleHelpfulMutation,
  useGetShopProductsQuery,
  useSendContactMessageMutation,
  useSubscribeNewsletterMutation,
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useGetMyOrdersQuery,
  useGetOrderAddressesQuery,
  useTrackOrderQuery,
  useBuyNowQuery,
  useCreateOrderMutation,
  useCancelOrderMutation,
  useApplyCouponMutation,
  useLoginMutation,
  useSignUpMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useLogoutMutation,
  useGetDeleteCheckQuery,
  useDeleteAccountMutation,
  useSendDeleteCodeMutation,
  useGetWishlistQuery,
  useAddWishlistMutation,
  useRemoveWishlistMutation,
  useClearWishlistServerMutation,
  useSyncWishlistMutation,
} = apiSlice;
