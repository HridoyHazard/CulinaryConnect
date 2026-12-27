import { RESERVATIONS_URL } from "../constants";
import { apiSlice } from "./apiSlice";

export const reservationSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getReservations: builder.query({
      query: () => RESERVATIONS_URL,
      providesTags: ["Reservation"],
    }),
    getReservationsByUser: builder.query({
      query: (userId) => `${RESERVATIONS_URL}/user/${userId}`,
      providesTags: ["Reservation"],
    }),
    getReservationById: builder.query({
      query: (id) => `${RESERVATIONS_URL}/${id}`,
      providesTags: ["Reservation"],
    }),
    createReservation: builder.mutation({
      query: (reservationData) => ({
        url: RESERVATIONS_URL,
        method: "POST",
        body: reservationData,
      }),
      invalidatesTags: ["Reservation", "Table"],
    }),
    cancelReservation: builder.mutation({
      query: (id) => ({
        url: `${RESERVATIONS_URL}/cancel/${id}`,
        method: "PUT",
      }),
      invalidatesTags: ["Reservation", "Table"],
    }),
    deleteReservation: builder.mutation({
      query: (id) => ({
        url: `${RESERVATIONS_URL}/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Reservation", "Table"],
    }),
  }),
});

export const {
  useGetReservationsQuery,
  useGetReservationsByUserQuery,
  useGetReservationByIdQuery,
  useCreateReservationMutation,
  useCancelReservationMutation,
  useDeleteReservationMutation,
} = reservationSlice;
