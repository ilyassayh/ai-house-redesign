CREATE TABLE "room_redesigns" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_email" varchar(255) NOT NULL,
	"room_type" varchar(255) NOT NULL,
	"design_type" varchar(255) NOT NULL,
	"additional_req" text,
	"raw_image_url" varchar(1000) NOT NULL,
	"generated_image_url" varchar(1000),
	"generated_image_stored_url" varchar(1000),
	"generated_image_base64" text,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255),
	"email" varchar(255) NOT NULL,
	"image_url" varchar(500),
	"credits" integer DEFAULT 4 NOT NULL,
	"is_admin" integer DEFAULT 0 NOT NULL
);
