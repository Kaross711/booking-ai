import { z } from "zod";

export const AvailabilitySchema = z.object({
    restaurant_id: z.string().uuid(),
    start_at: z.string().datetime(),
    duration_min: z.number().int().min(30).max(240).default(90),
    party_size: z.number().int().min(1).max(20)
});

export const CreateBookingSchema = z.object({
    restaurant_id: z.string().uuid(),
    customer_name: z.string().min(1),
    phone: z.string().optional(),
    email: z.string().email().optional(),
    party_size: z.number().int().min(1),
    start_at: z.string().datetime(),
    duration_min: z.number().int().min(30).max(240).default(90),
    notes: z.string().optional()
});

export const UpdateBookingSchema = z.object({
    booking_id: z.string().uuid(),
    start_at: z.string().datetime().optional(),
    party_size: z.number().int().min(1).optional(),
    notes: z.string().optional()
});

export const CancelBookingSchema = z.object({
    booking_id: z.string().uuid()
});
