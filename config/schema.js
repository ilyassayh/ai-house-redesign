import {
  pgTable,
  serial,
  varchar,
  integer,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).notNull(),
  imageUrl: varchar("image_url", { length: 500 }),   // ✅ DB column name
  credits: integer("credits").notNull().default(4),
  isAdmin: integer("is_admin").notNull().default(0),
});

export const roomRedesigns = pgTable("room_redesigns", {
  id: serial("id").primaryKey(),
  userEmail: varchar("user_email", { length: 255 }).notNull(),
  roomType: varchar("room_type", { length: 255 }).notNull(),
  designType: varchar("design_type", { length: 255 }).notNull(),
  additionalReq: text("additional_req"),
  rawImageUrl: varchar("raw_image_url", { length: 1000 }).notNull(),
  generatedImageUrl: varchar("generated_image_url", { length: 1000 }),
  generatedImageStoredUrl: varchar("generated_image_stored_url", { length: 1000 }),
  generatedImageBase64: text("generated_image_base64"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});
