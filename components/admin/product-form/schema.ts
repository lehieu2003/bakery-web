import * as z from 'zod';

export const productSchema = z.object({
  name: z
    .string()
    .min(1, 'Product name is required')
    .max(200, 'Name is too long'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .regex(
      /^[a-z0-9-]+$/,
      'Slug must contain only lowercase letters, numbers, and hyphens',
    ),
  categoryIds: z
    .array(z.string())
    .min(1, 'Please select at least one category'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  shortDesc: z.string().max(150, 'Short description is too long').optional(),
  fullDesc: z.string().optional(),
  isActive: z.boolean().default(true),
});

export type ProductFormValues = z.infer<typeof productSchema>;
