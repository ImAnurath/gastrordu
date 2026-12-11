import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_error_reports_status" AS ENUM('yeni', 'inceleniyor', 'cozuldu');
  CREATE TYPE "public"."enum_error_reports_kind" AS ENUM('server', 'client');
  CREATE TABLE "error_reports" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_error_reports_status" DEFAULT 'yeni' NOT NULL,
  	"path" varchar NOT NULL,
  	"digest" varchar NOT NULL,
  	"kind" "enum_error_reports_kind" NOT NULL,
  	"count" numeric DEFAULT 1,
  	"first_seen" timestamp(3) with time zone,
  	"last_seen" timestamp(3) with time zone,
  	"note" varchar,
  	"message" varchar,
  	"user_agent" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "error_reports_id" integer;
  CREATE INDEX "error_reports_digest_idx" ON "error_reports" USING btree ("digest");
  CREATE INDEX "error_reports_updated_at_idx" ON "error_reports" USING btree ("updated_at");
  CREATE INDEX "error_reports_created_at_idx" ON "error_reports" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_error_reports_fk" FOREIGN KEY ("error_reports_id") REFERENCES "public"."error_reports"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_error_reports_id_idx" ON "payload_locked_documents_rels" USING btree ("error_reports_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "error_reports" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "error_reports" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_error_reports_fk";
  
  DROP INDEX IF EXISTS "payload_locked_documents_rels_error_reports_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "error_reports_id";
  DROP TYPE "public"."enum_error_reports_status";
  DROP TYPE "public"."enum_error_reports_kind";`)
}
