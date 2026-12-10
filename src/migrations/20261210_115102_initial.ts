import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_hero_buttons_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_pages_blocks_hero_variant" AS ENUM('split', 'background');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_width" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_image_text_image_position" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_image_text_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_pages_blocks_image_text_background" AS ENUM('cream', 'sand');
  CREATE TYPE "public"."enum_pages_blocks_card_grid_cards_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_pages_blocks_card_grid_style" AS ENUM('numbered', 'image');
  CREATE TYPE "public"."enum_pages_blocks_card_grid_footer_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_pages_blocks_gallery_source" AS ENUM('selected', 'category');
  CREATE TYPE "public"."enum_pages_blocks_gallery_category" AS ENUM('food', 'scenic', 'poster', 'event', 'other');
  CREATE TYPE "public"."enum_pages_blocks_video_source" AS ENUM('link', 'upload');
  CREATE TYPE "public"."enum_pages_blocks_cta_button_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_pages_blocks_cta_background" AS ENUM('navy', 'coral');
  CREATE TYPE "public"."enum_pages_blocks_events_list_mode" AS ENUM('upcoming', 'past', 'featured', 'all');
  CREATE TYPE "public"."enum_pages_blocks_announcements_mode" AS ENUM('active', 'selected');
  CREATE TYPE "public"."enum_pages_blocks_competition_application_deadline_tz" AS ENUM('Europe/Istanbul');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_buttons_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_variant" AS ENUM('split', 'background');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_width" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_image_text_image_position" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_image_text_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__pages_v_blocks_image_text_background" AS ENUM('cream', 'sand');
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_cards_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_style" AS ENUM('numbered', 'image');
  CREATE TYPE "public"."enum__pages_v_blocks_card_grid_footer_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_source" AS ENUM('selected', 'category');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_category" AS ENUM('food', 'scenic', 'poster', 'event', 'other');
  CREATE TYPE "public"."enum__pages_v_blocks_video_source" AS ENUM('link', 'upload');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_button_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_background" AS ENUM('navy', 'coral');
  CREATE TYPE "public"."enum__pages_v_blocks_events_list_mode" AS ENUM('upcoming', 'past', 'featured', 'all');
  CREATE TYPE "public"."enum__pages_v_blocks_announcements_mode" AS ENUM('active', 'selected');
  CREATE TYPE "public"."enum__pages_v_blocks_competition_application_deadline_tz" AS ENUM('Europe/Istanbul');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_events_blocks_hero_buttons_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_events_blocks_hero_variant" AS ENUM('split', 'background');
  CREATE TYPE "public"."enum_events_blocks_rich_text_width" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum_events_blocks_image_text_image_position" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum_events_blocks_image_text_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_events_blocks_image_text_background" AS ENUM('cream', 'sand');
  CREATE TYPE "public"."enum_events_blocks_card_grid_cards_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_events_blocks_card_grid_style" AS ENUM('numbered', 'image');
  CREATE TYPE "public"."enum_events_blocks_card_grid_footer_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_events_blocks_gallery_source" AS ENUM('selected', 'category');
  CREATE TYPE "public"."enum_events_blocks_gallery_category" AS ENUM('food', 'scenic', 'poster', 'event', 'other');
  CREATE TYPE "public"."enum_events_blocks_video_source" AS ENUM('link', 'upload');
  CREATE TYPE "public"."enum_events_blocks_cta_button_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_events_blocks_cta_background" AS ENUM('navy', 'coral');
  CREATE TYPE "public"."enum_events_blocks_events_list_mode" AS ENUM('upcoming', 'past', 'featured', 'all');
  CREATE TYPE "public"."enum_events_blocks_announcements_mode" AS ENUM('active', 'selected');
  CREATE TYPE "public"."enum_events_blocks_competition_application_deadline_tz" AS ENUM('Europe/Istanbul');
  CREATE TYPE "public"."enum_events_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__events_v_blocks_hero_buttons_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__events_v_blocks_hero_variant" AS ENUM('split', 'background');
  CREATE TYPE "public"."enum__events_v_blocks_rich_text_width" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum__events_v_blocks_image_text_image_position" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum__events_v_blocks_image_text_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__events_v_blocks_image_text_background" AS ENUM('cream', 'sand');
  CREATE TYPE "public"."enum__events_v_blocks_card_grid_cards_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__events_v_blocks_card_grid_style" AS ENUM('numbered', 'image');
  CREATE TYPE "public"."enum__events_v_blocks_card_grid_footer_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__events_v_blocks_gallery_source" AS ENUM('selected', 'category');
  CREATE TYPE "public"."enum__events_v_blocks_gallery_category" AS ENUM('food', 'scenic', 'poster', 'event', 'other');
  CREATE TYPE "public"."enum__events_v_blocks_video_source" AS ENUM('link', 'upload');
  CREATE TYPE "public"."enum__events_v_blocks_cta_button_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__events_v_blocks_cta_background" AS ENUM('navy', 'coral');
  CREATE TYPE "public"."enum__events_v_blocks_events_list_mode" AS ENUM('upcoming', 'past', 'featured', 'all');
  CREATE TYPE "public"."enum__events_v_blocks_announcements_mode" AS ENUM('active', 'selected');
  CREATE TYPE "public"."enum__events_v_blocks_competition_application_deadline_tz" AS ENUM('Europe/Istanbul');
  CREATE TYPE "public"."enum__events_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_news_cta_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_news_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__news_v_version_cta_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__news_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_announcements_deadline_tz" AS ENUM('Europe/Istanbul');
  CREATE TYPE "public"."enum_announcements_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_announcements_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__announcements_v_version_deadline_tz" AS ENUM('Europe/Istanbul');
  CREATE TYPE "public"."enum__announcements_v_version_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__announcements_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_gi_products_type" AS ENUM('Menşe Adı', 'Mahreç İşareti');
  CREATE TYPE "public"."enum_gi_products_registration_status" AS ENUM('Tescilli', 'Başvuru');
  CREATE TYPE "public"."enum_gi_products_group" AS ENUM('Yöresel Yemekler', 'Hamur İşleri & Tatlılar', 'Ürünler & Turşular', 'El Sanatları');
  CREATE TYPE "public"."enum_gi_products_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__gi_products_v_version_type" AS ENUM('Menşe Adı', 'Mahreç İşareti');
  CREATE TYPE "public"."enum__gi_products_v_version_group" AS ENUM('Yöresel Yemekler', 'Hamur İşleri & Tatlılar', 'Ürünler & Turşular', 'El Sanatları');
  CREATE TYPE "public"."enum__gi_products_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_media_category" AS ENUM('food', 'scenic', 'poster', 'event', 'other');
  CREATE TYPE "public"."enum_users_role" AS ENUM('super-admin', 'editor');
  CREATE TYPE "public"."enum_site_settings_menu_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_site_settings_footer_quick_links_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum_site_settings_socials_platform" AS ENUM('instagram', 'facebook', 'x', 'youtube');
  CREATE TYPE "public"."enum_site_settings_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__site_settings_v_version_menu_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__site_settings_v_version_footer_quick_links_link_type" AS ENUM('internal', 'external');
  CREATE TYPE "public"."enum__site_settings_v_version_socials_platform" AS ENUM('instagram', 'facebook', 'x', 'youtube');
  CREATE TYPE "public"."enum__site_settings_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "pages_blocks_hero_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_pages_blocks_hero_buttons_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_pages_blocks_hero_variant" DEFAULT 'split',
  	"eyebrow" varchar,
  	"title" varchar,
  	"script_title" varchar,
  	"text" varchar,
  	"media_id" integer,
  	"badge_line1" varchar,
  	"badge_line2" varchar,
  	"badge_line3" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"width" "enum_pages_blocks_rich_text_width" DEFAULT 'narrow',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_image_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"content" jsonb,
  	"image_id" integer,
  	"image_position" "enum_pages_blocks_image_text_image_position" DEFAULT 'right',
  	"link_type" "enum_pages_blocks_image_text_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"background" "enum_pages_blocks_image_text_background" DEFAULT 'cream',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"tag" varchar,
  	"link_type" "enum_pages_blocks_card_grid_cards_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "pages_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"intro" varchar,
  	"style" "enum_pages_blocks_card_grid_style" DEFAULT 'numbered',
  	"footer_link_type" "enum_pages_blocks_card_grid_footer_link_type" DEFAULT 'internal',
  	"footer_link_url" varchar,
  	"footer_link_label" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum_pages_blocks_gallery_source" DEFAULT 'selected',
  	"category" "enum_pages_blocks_gallery_category",
  	"limit" numeric DEFAULT 12,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_collage_labels" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_collage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Festivalde Neler Var?',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum_pages_blocks_video_source" DEFAULT 'link',
  	"file_id" integer,
  	"url" varchar,
  	"poster_id" integer,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"button_type" "enum_pages_blocks_cta_button_type" DEFAULT 'internal',
  	"button_url" varchar,
  	"button_label" varchar,
  	"background" "enum_pages_blocks_cta_background" DEFAULT 'navy',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_events_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"mode" "enum_pages_blocks_events_list_mode" DEFAULT 'upcoming',
  	"limit" numeric DEFAULT 6,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_news_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"limit" numeric DEFAULT 3,
  	"show_more_link" boolean DEFAULT false,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"mode" "enum_pages_blocks_announcements_mode" DEFAULT 'active',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_program" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"event_id" integer,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_gi_products" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"intro" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_competition_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_competition_prizes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"rank" varchar,
  	"prize" varchar
  );
  
  CREATE TABLE "pages_blocks_competition_rules" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_competition" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"motto" varchar,
  	"date_label" varchar,
  	"time" varchar,
  	"venue" varchar,
  	"results_label" varchar,
  	"poster_id" integer,
  	"application_date_label" varchar,
  	"application_deadline_label" varchar,
  	"application_deadline" timestamp(3) with time zone,
  	"application_deadline_tz" "enum_pages_blocks_competition_application_deadline_tz" DEFAULT 'Europe/Istanbul',
  	"application_place" varchar,
  	"application_phone" varchar,
  	"application_official_source" varchar,
  	"application_note" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_document_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_contact_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"show_contact" boolean DEFAULT true,
  	"map_embed_url" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"subtitle" varchar,
  	"header_image_id" integer,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer,
  	"media_id" integer,
  	"announcements_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_hero_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum__pages_v_blocks_hero_buttons_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__pages_v_blocks_hero_variant" DEFAULT 'split',
  	"eyebrow" varchar,
  	"title" varchar,
  	"script_title" varchar,
  	"text" varchar,
  	"media_id" integer,
  	"badge_line1" varchar,
  	"badge_line2" varchar,
  	"badge_line3" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"width" "enum__pages_v_blocks_rich_text_width" DEFAULT 'narrow',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_image_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"content" jsonb,
  	"image_id" integer,
  	"image_position" "enum__pages_v_blocks_image_text_image_position" DEFAULT 'right',
  	"link_type" "enum__pages_v_blocks_image_text_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"background" "enum__pages_v_blocks_image_text_background" DEFAULT 'cream',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"tag" varchar,
  	"link_type" "enum__pages_v_blocks_card_grid_cards_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"intro" varchar,
  	"style" "enum__pages_v_blocks_card_grid_style" DEFAULT 'numbered',
  	"footer_link_type" "enum__pages_v_blocks_card_grid_footer_link_type" DEFAULT 'internal',
  	"footer_link_url" varchar,
  	"footer_link_label" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum__pages_v_blocks_gallery_source" DEFAULT 'selected',
  	"category" "enum__pages_v_blocks_gallery_category",
  	"limit" numeric DEFAULT 12,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_collage_labels" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_collage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Festivalde Neler Var?',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum__pages_v_blocks_video_source" DEFAULT 'link',
  	"file_id" integer,
  	"url" varchar,
  	"poster_id" integer,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"button_type" "enum__pages_v_blocks_cta_button_type" DEFAULT 'internal',
  	"button_url" varchar,
  	"button_label" varchar,
  	"background" "enum__pages_v_blocks_cta_background" DEFAULT 'navy',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_events_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"mode" "enum__pages_v_blocks_events_list_mode" DEFAULT 'upcoming',
  	"limit" numeric DEFAULT 6,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_news_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"limit" numeric DEFAULT 3,
  	"show_more_link" boolean DEFAULT false,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"mode" "enum__pages_v_blocks_announcements_mode" DEFAULT 'active',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_program" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"event_id" integer,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_gi_products" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"intro" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_competition_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_competition_prizes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"rank" varchar,
  	"prize" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_competition_rules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_competition" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"motto" varchar,
  	"date_label" varchar,
  	"time" varchar,
  	"venue" varchar,
  	"results_label" varchar,
  	"poster_id" integer,
  	"application_date_label" varchar,
  	"application_deadline_label" varchar,
  	"application_deadline" timestamp(3) with time zone,
  	"application_deadline_tz" "enum__pages_v_blocks_competition_application_deadline_tz" DEFAULT 'Europe/Istanbul',
  	"application_place" varchar,
  	"application_phone" varchar,
  	"application_official_source" varchar,
  	"application_note" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_document_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"show_contact" boolean DEFAULT true,
  	"map_embed_url" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_subtitle" varchar,
  	"version_header_image_id" integer,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_updated_by_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer,
  	"media_id" integer,
  	"announcements_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "events_program" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"time" varchar,
  	"title" varchar,
  	"description" varchar,
  	"location" varchar
  );
  
  CREATE TABLE "events_blocks_hero_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_events_blocks_hero_buttons_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "events_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"variant" "enum_events_blocks_hero_variant" DEFAULT 'split',
  	"eyebrow" varchar,
  	"title" varchar,
  	"script_title" varchar,
  	"text" varchar,
  	"media_id" integer,
  	"badge_line1" varchar,
  	"badge_line2" varchar,
  	"badge_line3" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"width" "enum_events_blocks_rich_text_width" DEFAULT 'narrow',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_image_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"content" jsonb,
  	"image_id" integer,
  	"image_position" "enum_events_blocks_image_text_image_position" DEFAULT 'right',
  	"link_type" "enum_events_blocks_image_text_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"background" "enum_events_blocks_image_text_background" DEFAULT 'cream',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "events_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"tag" varchar,
  	"link_type" "enum_events_blocks_card_grid_cards_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "events_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"intro" varchar,
  	"style" "enum_events_blocks_card_grid_style" DEFAULT 'numbered',
  	"footer_link_type" "enum_events_blocks_card_grid_footer_link_type" DEFAULT 'internal',
  	"footer_link_url" varchar,
  	"footer_link_label" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum_events_blocks_gallery_source" DEFAULT 'selected',
  	"category" "enum_events_blocks_gallery_category",
  	"limit" numeric DEFAULT 12,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_collage_labels" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "events_blocks_collage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Festivalde Neler Var?',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum_events_blocks_video_source" DEFAULT 'link',
  	"file_id" integer,
  	"url" varchar,
  	"poster_id" integer,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"button_type" "enum_events_blocks_cta_button_type" DEFAULT 'internal',
  	"button_url" varchar,
  	"button_label" varchar,
  	"background" "enum_events_blocks_cta_background" DEFAULT 'navy',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_events_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"mode" "enum_events_blocks_events_list_mode" DEFAULT 'upcoming',
  	"limit" numeric DEFAULT 6,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_news_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"limit" numeric DEFAULT 3,
  	"show_more_link" boolean DEFAULT false,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"mode" "enum_events_blocks_announcements_mode" DEFAULT 'active',
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_program" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"event_id" integer,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_gi_products" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"intro" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_competition_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "events_blocks_competition_prizes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"rank" varchar,
  	"prize" varchar
  );
  
  CREATE TABLE "events_blocks_competition_rules" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "events_blocks_competition" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"motto" varchar,
  	"date_label" varchar,
  	"time" varchar,
  	"venue" varchar,
  	"results_label" varchar,
  	"poster_id" integer,
  	"application_date_label" varchar,
  	"application_deadline_label" varchar,
  	"application_deadline" timestamp(3) with time zone,
  	"application_deadline_tz" "enum_events_blocks_competition_application_deadline_tz" DEFAULT 'Europe/Istanbul',
  	"application_place" varchar,
  	"application_phone" varchar,
  	"application_official_source" varchar,
  	"application_note" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_document_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events_blocks_contact_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"show_contact" boolean DEFAULT true,
  	"map_embed_url" varchar,
  	"anchor" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"start_date" timestamp(3) with time zone,
  	"end_date" timestamp(3) with time zone,
  	"venue" varchar,
  	"address" varchar,
  	"summary" varchar,
  	"cover_image_id" integer,
  	"motto" varchar,
  	"featured" boolean DEFAULT false,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_events_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "events_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer,
  	"media_id" integer,
  	"announcements_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "_events_v_version_program" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"time" varchar,
  	"title" varchar,
  	"description" varchar,
  	"location" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_blocks_hero_buttons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum__events_v_blocks_hero_buttons_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"variant" "enum__events_v_blocks_hero_variant" DEFAULT 'split',
  	"eyebrow" varchar,
  	"title" varchar,
  	"script_title" varchar,
  	"text" varchar,
  	"media_id" integer,
  	"badge_line1" varchar,
  	"badge_line2" varchar,
  	"badge_line3" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"width" "enum__events_v_blocks_rich_text_width" DEFAULT 'narrow',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_image_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"content" jsonb,
  	"image_id" integer,
  	"image_position" "enum__events_v_blocks_image_text_image_position" DEFAULT 'right',
  	"link_type" "enum__events_v_blocks_image_text_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"background" "enum__events_v_blocks_image_text_background" DEFAULT 'cream',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_card_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"image_id" integer,
  	"tag" varchar,
  	"link_type" "enum__events_v_blocks_card_grid_cards_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_blocks_card_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"intro" varchar,
  	"style" "enum__events_v_blocks_card_grid_style" DEFAULT 'numbered',
  	"footer_link_type" "enum__events_v_blocks_card_grid_footer_link_type" DEFAULT 'internal',
  	"footer_link_url" varchar,
  	"footer_link_label" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum__events_v_blocks_gallery_source" DEFAULT 'selected',
  	"category" "enum__events_v_blocks_gallery_category",
  	"limit" numeric DEFAULT 12,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_collage_labels" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_blocks_collage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Festivalde Neler Var?',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum__events_v_blocks_video_source" DEFAULT 'link',
  	"file_id" integer,
  	"url" varchar,
  	"poster_id" integer,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"button_type" "enum__events_v_blocks_cta_button_type" DEFAULT 'internal',
  	"button_url" varchar,
  	"button_label" varchar,
  	"background" "enum__events_v_blocks_cta_background" DEFAULT 'navy',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_events_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"mode" "enum__events_v_blocks_events_list_mode" DEFAULT 'upcoming',
  	"limit" numeric DEFAULT 6,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_news_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"limit" numeric DEFAULT 3,
  	"show_more_link" boolean DEFAULT false,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"mode" "enum__events_v_blocks_announcements_mode" DEFAULT 'active',
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_program" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"event_id" integer,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_gi_products" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"intro" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_competition_categories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_blocks_competition_prizes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"rank" varchar,
  	"prize" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_blocks_competition_rules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_events_v_blocks_competition" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"motto" varchar,
  	"date_label" varchar,
  	"time" varchar,
  	"venue" varchar,
  	"results_label" varchar,
  	"poster_id" integer,
  	"application_date_label" varchar,
  	"application_deadline_label" varchar,
  	"application_deadline" timestamp(3) with time zone,
  	"application_deadline_tz" "enum__events_v_blocks_competition_application_deadline_tz" DEFAULT 'Europe/Istanbul',
  	"application_place" varchar,
  	"application_phone" varchar,
  	"application_official_source" varchar,
  	"application_note" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_document_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v_blocks_contact_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"show_contact" boolean DEFAULT true,
  	"map_embed_url" varchar,
  	"anchor" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_events_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_start_date" timestamp(3) with time zone,
  	"version_end_date" timestamp(3) with time zone,
  	"version_venue" varchar,
  	"version_address" varchar,
  	"version_summary" varchar,
  	"version_cover_image_id" integer,
  	"version_motto" varchar,
  	"version_featured" boolean DEFAULT false,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_updated_by_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__events_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_events_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer,
  	"media_id" integer,
  	"announcements_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "news" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"date" timestamp(3) with time zone,
  	"summary" varchar,
  	"cover_image_id" integer,
  	"body" jsonb,
  	"cta_type" "enum_news_cta_type" DEFAULT 'internal',
  	"cta_url" varchar,
  	"cta_label" varchar,
  	"attachment_id" integer,
  	"related_event_id" integer,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_image_id" integer,
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_news_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "news_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer
  );
  
  CREATE TABLE "_news_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_date" timestamp(3) with time zone,
  	"version_summary" varchar,
  	"version_cover_image_id" integer,
  	"version_body" jsonb,
  	"version_cta_type" "enum__news_v_version_cta_type" DEFAULT 'internal',
  	"version_cta_url" varchar,
  	"version_cta_label" varchar,
  	"version_attachment_id" integer,
  	"version_related_event_id" integer,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_seo_image_id" integer,
  	"version_updated_by_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__news_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_news_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer
  );
  
  CREATE TABLE "announcements" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"ended_title" varchar,
  	"deadline" timestamp(3) with time zone,
  	"deadline_tz" "enum_announcements_deadline_tz" DEFAULT 'Europe/Istanbul',
  	"deadline_label" varchar,
  	"link_type" "enum_announcements_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"related_event_id" integer,
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_announcements_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "announcements_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer
  );
  
  CREATE TABLE "_announcements_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_ended_title" varchar,
  	"version_deadline" timestamp(3) with time zone,
  	"version_deadline_tz" "enum__announcements_v_version_deadline_tz" DEFAULT 'Europe/Istanbul',
  	"version_deadline_label" varchar,
  	"version_link_type" "enum__announcements_v_version_link_type" DEFAULT 'internal',
  	"version_link_url" varchar,
  	"version_link_label" varchar,
  	"version_related_event_id" integer,
  	"version_updated_by_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__announcements_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_announcements_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer
  );
  
  CREATE TABLE "gi_products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"tescil_no" numeric,
  	"type" "enum_gi_products_type",
  	"status" "enum_gi_products_registration_status",
  	"group" "enum_gi_products_group",
  	"order" numeric DEFAULT 0,
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_gi_products_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_gi_products_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_tescil_no" numeric,
  	"version_type" "enum__gi_products_v_version_type",
  	"version_status" "enum_gi_products_registration_status",
  	"version_group" "enum__gi_products_v_version_group",
  	"version_order" numeric DEFAULT 0,
  	"version_updated_by_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__gi_products_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"caption" varchar,
  	"category" "enum_media_category" DEFAULT 'other',
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_hero_url" varchar,
  	"sizes_hero_width" numeric,
  	"sizes_hero_height" numeric,
  	"sizes_hero_mime_type" varchar,
  	"sizes_hero_filesize" numeric,
  	"sizes_hero_filename" varchar
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"updated_by_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer,
  	"announcements_id" integer,
  	"gi_products_id" integer,
  	"media_id" integer,
  	"documents_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_menu" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_site_settings_menu_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "site_settings_footer_quick_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_type" "enum_site_settings_footer_quick_links_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar
  );
  
  CREATE TABLE "site_settings_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_site_settings_socials_platform",
  	"url" varchar
  );
  
  CREATE TABLE "site_settings_sponsors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tier" varchar
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_name" varchar DEFAULT 'GastroOrdu',
  	"logo_id" integer,
  	"footer_about" varchar,
  	"contact_address" varchar,
  	"contact_phone" varchar,
  	"contact_email" varchar,
  	"contact_web" varchar,
  	"updated_by_id" integer,
  	"_status" "enum_site_settings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "site_settings_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "_site_settings_v_version_menu" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum__site_settings_v_version_menu_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_footer_quick_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_type" "enum__site_settings_v_version_footer_quick_links_link_type" DEFAULT 'internal',
  	"link_url" varchar,
  	"link_label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__site_settings_v_version_socials_platform",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_sponsors" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"tier" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_site_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_site_name" varchar DEFAULT 'GastroOrdu',
  	"version_logo_id" integer,
  	"version_footer_about" varchar,
  	"version_contact_address" varchar,
  	"version_contact_phone" varchar,
  	"version_contact_email" varchar,
  	"version_contact_web" varchar,
  	"version_updated_by_id" integer,
  	"version__status" "enum__site_settings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_site_settings_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_site_settings_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"events_id" integer,
  	"news_id" integer,
  	"media_id" integer
  );
  
  ALTER TABLE "pages_blocks_hero_buttons" ADD CONSTRAINT "pages_blocks_hero_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_text" ADD CONSTRAINT "pages_blocks_image_text_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_text" ADD CONSTRAINT "pages_blocks_image_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_items" ADD CONSTRAINT "pages_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats" ADD CONSTRAINT "pages_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid_cards" ADD CONSTRAINT "pages_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid_cards" ADD CONSTRAINT "pages_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_card_grid" ADD CONSTRAINT "pages_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_gallery" ADD CONSTRAINT "pages_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_collage_labels" ADD CONSTRAINT "pages_blocks_collage_labels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_collage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_collage" ADD CONSTRAINT "pages_blocks_collage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_video" ADD CONSTRAINT "pages_blocks_video_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_video" ADD CONSTRAINT "pages_blocks_video_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_video" ADD CONSTRAINT "pages_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta" ADD CONSTRAINT "pages_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_events_list" ADD CONSTRAINT "pages_blocks_events_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_news_list" ADD CONSTRAINT "pages_blocks_news_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_announcements" ADD CONSTRAINT "pages_blocks_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_program" ADD CONSTRAINT "pages_blocks_program_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_program" ADD CONSTRAINT "pages_blocks_program_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_gi_products" ADD CONSTRAINT "pages_blocks_gi_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_competition_categories" ADD CONSTRAINT "pages_blocks_competition_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_competition_prizes" ADD CONSTRAINT "pages_blocks_competition_prizes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_competition_rules" ADD CONSTRAINT "pages_blocks_competition_rules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_competition" ADD CONSTRAINT "pages_blocks_competition_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_competition" ADD CONSTRAINT "pages_blocks_competition_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_document_list" ADD CONSTRAINT "pages_blocks_document_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_map" ADD CONSTRAINT "pages_blocks_contact_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_header_image_id_media_id_fk" FOREIGN KEY ("header_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_buttons" ADD CONSTRAINT "_pages_v_blocks_hero_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_text" ADD CONSTRAINT "_pages_v_blocks_image_text_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_text" ADD CONSTRAINT "_pages_v_blocks_image_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_items" ADD CONSTRAINT "_pages_v_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats" ADD CONSTRAINT "_pages_v_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_grid_cards" ADD CONSTRAINT "_pages_v_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_grid_cards" ADD CONSTRAINT "_pages_v_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_card_grid" ADD CONSTRAINT "_pages_v_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_gallery" ADD CONSTRAINT "_pages_v_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_collage_labels" ADD CONSTRAINT "_pages_v_blocks_collage_labels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_collage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_collage" ADD CONSTRAINT "_pages_v_blocks_collage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video" ADD CONSTRAINT "_pages_v_blocks_video_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video" ADD CONSTRAINT "_pages_v_blocks_video_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video" ADD CONSTRAINT "_pages_v_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta" ADD CONSTRAINT "_pages_v_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_events_list" ADD CONSTRAINT "_pages_v_blocks_events_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_news_list" ADD CONSTRAINT "_pages_v_blocks_news_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_announcements" ADD CONSTRAINT "_pages_v_blocks_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_program" ADD CONSTRAINT "_pages_v_blocks_program_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_program" ADD CONSTRAINT "_pages_v_blocks_program_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_gi_products" ADD CONSTRAINT "_pages_v_blocks_gi_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_competition_categories" ADD CONSTRAINT "_pages_v_blocks_competition_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_competition_prizes" ADD CONSTRAINT "_pages_v_blocks_competition_prizes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_competition_rules" ADD CONSTRAINT "_pages_v_blocks_competition_rules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_competition" ADD CONSTRAINT "_pages_v_blocks_competition_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_competition" ADD CONSTRAINT "_pages_v_blocks_competition_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_document_list" ADD CONSTRAINT "_pages_v_blocks_document_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_map" ADD CONSTRAINT "_pages_v_blocks_contact_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_header_image_id_media_id_fk" FOREIGN KEY ("version_header_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_program" ADD CONSTRAINT "events_program_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_hero_buttons" ADD CONSTRAINT "events_blocks_hero_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_hero" ADD CONSTRAINT "events_blocks_hero_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_blocks_hero" ADD CONSTRAINT "events_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_rich_text" ADD CONSTRAINT "events_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_image_text" ADD CONSTRAINT "events_blocks_image_text_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_blocks_image_text" ADD CONSTRAINT "events_blocks_image_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_stats_items" ADD CONSTRAINT "events_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_stats" ADD CONSTRAINT "events_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_card_grid_cards" ADD CONSTRAINT "events_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_blocks_card_grid_cards" ADD CONSTRAINT "events_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_card_grid" ADD CONSTRAINT "events_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_gallery" ADD CONSTRAINT "events_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_collage_labels" ADD CONSTRAINT "events_blocks_collage_labels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_blocks_collage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_collage" ADD CONSTRAINT "events_blocks_collage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_video" ADD CONSTRAINT "events_blocks_video_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_blocks_video" ADD CONSTRAINT "events_blocks_video_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_blocks_video" ADD CONSTRAINT "events_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_cta" ADD CONSTRAINT "events_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_events_list" ADD CONSTRAINT "events_blocks_events_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_news_list" ADD CONSTRAINT "events_blocks_news_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_announcements" ADD CONSTRAINT "events_blocks_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_program" ADD CONSTRAINT "events_blocks_program_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_blocks_program" ADD CONSTRAINT "events_blocks_program_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_gi_products" ADD CONSTRAINT "events_blocks_gi_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_competition_categories" ADD CONSTRAINT "events_blocks_competition_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_competition_prizes" ADD CONSTRAINT "events_blocks_competition_prizes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_competition_rules" ADD CONSTRAINT "events_blocks_competition_rules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_competition" ADD CONSTRAINT "events_blocks_competition_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_blocks_competition" ADD CONSTRAINT "events_blocks_competition_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_document_list" ADD CONSTRAINT "events_blocks_document_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_blocks_contact_map" ADD CONSTRAINT "events_blocks_contact_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_version_program" ADD CONSTRAINT "_events_v_version_program_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_hero_buttons" ADD CONSTRAINT "_events_v_blocks_hero_buttons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_hero" ADD CONSTRAINT "_events_v_blocks_hero_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_hero" ADD CONSTRAINT "_events_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_rich_text" ADD CONSTRAINT "_events_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_image_text" ADD CONSTRAINT "_events_v_blocks_image_text_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_image_text" ADD CONSTRAINT "_events_v_blocks_image_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_stats_items" ADD CONSTRAINT "_events_v_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_stats" ADD CONSTRAINT "_events_v_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_card_grid_cards" ADD CONSTRAINT "_events_v_blocks_card_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_card_grid_cards" ADD CONSTRAINT "_events_v_blocks_card_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_blocks_card_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_card_grid" ADD CONSTRAINT "_events_v_blocks_card_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_gallery" ADD CONSTRAINT "_events_v_blocks_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_collage_labels" ADD CONSTRAINT "_events_v_blocks_collage_labels_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_blocks_collage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_collage" ADD CONSTRAINT "_events_v_blocks_collage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_video" ADD CONSTRAINT "_events_v_blocks_video_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_video" ADD CONSTRAINT "_events_v_blocks_video_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_video" ADD CONSTRAINT "_events_v_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_cta" ADD CONSTRAINT "_events_v_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_events_list" ADD CONSTRAINT "_events_v_blocks_events_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_news_list" ADD CONSTRAINT "_events_v_blocks_news_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_announcements" ADD CONSTRAINT "_events_v_blocks_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_program" ADD CONSTRAINT "_events_v_blocks_program_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_program" ADD CONSTRAINT "_events_v_blocks_program_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_gi_products" ADD CONSTRAINT "_events_v_blocks_gi_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_competition_categories" ADD CONSTRAINT "_events_v_blocks_competition_categories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_competition_prizes" ADD CONSTRAINT "_events_v_blocks_competition_prizes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_competition_rules" ADD CONSTRAINT "_events_v_blocks_competition_rules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v_blocks_competition"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_competition" ADD CONSTRAINT "_events_v_blocks_competition_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_competition" ADD CONSTRAINT "_events_v_blocks_competition_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_document_list" ADD CONSTRAINT "_events_v_blocks_document_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_blocks_contact_map" ADD CONSTRAINT "_events_v_blocks_contact_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_parent_id_events_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_cover_image_id_media_id_fk" FOREIGN KEY ("version_cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v" ADD CONSTRAINT "_events_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_events_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_attachment_id_documents_id_fk" FOREIGN KEY ("attachment_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_related_event_id_events_id_fk" FOREIGN KEY ("related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_seo_image_id_media_id_fk" FOREIGN KEY ("seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news_rels" ADD CONSTRAINT "news_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news_rels" ADD CONSTRAINT "news_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news_rels" ADD CONSTRAINT "news_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news_rels" ADD CONSTRAINT "news_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_parent_id_news_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."news"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_version_cover_image_id_media_id_fk" FOREIGN KEY ("version_cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_version_attachment_id_documents_id_fk" FOREIGN KEY ("version_attachment_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_version_related_event_id_events_id_fk" FOREIGN KEY ("version_related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_version_seo_image_id_media_id_fk" FOREIGN KEY ("version_seo_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v" ADD CONSTRAINT "_news_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_news_v_rels" ADD CONSTRAINT "_news_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_news_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_news_v_rels" ADD CONSTRAINT "_news_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_news_v_rels" ADD CONSTRAINT "_news_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_news_v_rels" ADD CONSTRAINT "_news_v_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements" ADD CONSTRAINT "announcements_related_event_id_events_id_fk" FOREIGN KEY ("related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "announcements" ADD CONSTRAINT "announcements_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "announcements_rels" ADD CONSTRAINT "announcements_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements_rels" ADD CONSTRAINT "announcements_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements_rels" ADD CONSTRAINT "announcements_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "announcements_rels" ADD CONSTRAINT "announcements_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_announcements_v" ADD CONSTRAINT "_announcements_v_parent_id_announcements_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."announcements"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_announcements_v" ADD CONSTRAINT "_announcements_v_version_related_event_id_events_id_fk" FOREIGN KEY ("version_related_event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_announcements_v" ADD CONSTRAINT "_announcements_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_announcements_v_rels" ADD CONSTRAINT "_announcements_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_announcements_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_announcements_v_rels" ADD CONSTRAINT "_announcements_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_announcements_v_rels" ADD CONSTRAINT "_announcements_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_announcements_v_rels" ADD CONSTRAINT "_announcements_v_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gi_products" ADD CONSTRAINT "gi_products_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_gi_products_v" ADD CONSTRAINT "_gi_products_v_parent_id_gi_products_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."gi_products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_gi_products_v" ADD CONSTRAINT "_gi_products_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media" ADD CONSTRAINT "media_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "documents" ADD CONSTRAINT "documents_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_gi_products_fk" FOREIGN KEY ("gi_products_id") REFERENCES "public"."gi_products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_menu" ADD CONSTRAINT "site_settings_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_footer_quick_links" ADD CONSTRAINT "site_settings_footer_quick_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_socials" ADD CONSTRAINT "site_settings_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_sponsors" ADD CONSTRAINT "site_settings_sponsors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_texts" ADD CONSTRAINT "site_settings_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_rels" ADD CONSTRAINT "site_settings_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_rels" ADD CONSTRAINT "site_settings_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_rels" ADD CONSTRAINT "site_settings_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_rels" ADD CONSTRAINT "site_settings_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_rels" ADD CONSTRAINT "site_settings_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_menu" ADD CONSTRAINT "_site_settings_v_version_menu_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_footer_quick_links" ADD CONSTRAINT "_site_settings_v_version_footer_quick_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_socials" ADD CONSTRAINT "_site_settings_v_version_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_sponsors" ADD CONSTRAINT "_site_settings_v_version_sponsors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v" ADD CONSTRAINT "_site_settings_v_version_updated_by_id_users_id_fk" FOREIGN KEY ("version_updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_site_settings_v_texts" ADD CONSTRAINT "_site_settings_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_rels" ADD CONSTRAINT "_site_settings_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_rels" ADD CONSTRAINT "_site_settings_v_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_rels" ADD CONSTRAINT "_site_settings_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_rels" ADD CONSTRAINT "_site_settings_v_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_rels" ADD CONSTRAINT "_site_settings_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_buttons_order_idx" ON "pages_blocks_hero_buttons" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_buttons_parent_id_idx" ON "pages_blocks_hero_buttons" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_media_idx" ON "pages_blocks_hero" USING btree ("media_id");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_text_order_idx" ON "pages_blocks_image_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_text_parent_id_idx" ON "pages_blocks_image_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_text_path_idx" ON "pages_blocks_image_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_text_image_idx" ON "pages_blocks_image_text" USING btree ("image_id");
  CREATE INDEX "pages_blocks_stats_items_order_idx" ON "pages_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_items_parent_id_idx" ON "pages_blocks_stats_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_order_idx" ON "pages_blocks_stats" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_parent_id_idx" ON "pages_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_path_idx" ON "pages_blocks_stats" USING btree ("_path");
  CREATE INDEX "pages_blocks_card_grid_cards_order_idx" ON "pages_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_grid_cards_parent_id_idx" ON "pages_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_grid_cards_image_idx" ON "pages_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "pages_blocks_card_grid_order_idx" ON "pages_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_card_grid_parent_id_idx" ON "pages_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_card_grid_path_idx" ON "pages_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_gallery_order_idx" ON "pages_blocks_gallery" USING btree ("_order");
  CREATE INDEX "pages_blocks_gallery_parent_id_idx" ON "pages_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_gallery_path_idx" ON "pages_blocks_gallery" USING btree ("_path");
  CREATE INDEX "pages_blocks_collage_labels_order_idx" ON "pages_blocks_collage_labels" USING btree ("_order");
  CREATE INDEX "pages_blocks_collage_labels_parent_id_idx" ON "pages_blocks_collage_labels" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_collage_order_idx" ON "pages_blocks_collage" USING btree ("_order");
  CREATE INDEX "pages_blocks_collage_parent_id_idx" ON "pages_blocks_collage" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_collage_path_idx" ON "pages_blocks_collage" USING btree ("_path");
  CREATE INDEX "pages_blocks_video_order_idx" ON "pages_blocks_video" USING btree ("_order");
  CREATE INDEX "pages_blocks_video_parent_id_idx" ON "pages_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_video_path_idx" ON "pages_blocks_video" USING btree ("_path");
  CREATE INDEX "pages_blocks_video_file_idx" ON "pages_blocks_video" USING btree ("file_id");
  CREATE INDEX "pages_blocks_video_poster_idx" ON "pages_blocks_video" USING btree ("poster_id");
  CREATE INDEX "pages_blocks_cta_order_idx" ON "pages_blocks_cta" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_parent_id_idx" ON "pages_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_path_idx" ON "pages_blocks_cta" USING btree ("_path");
  CREATE INDEX "pages_blocks_events_list_order_idx" ON "pages_blocks_events_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_events_list_parent_id_idx" ON "pages_blocks_events_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_events_list_path_idx" ON "pages_blocks_events_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_news_list_order_idx" ON "pages_blocks_news_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_news_list_parent_id_idx" ON "pages_blocks_news_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_news_list_path_idx" ON "pages_blocks_news_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_announcements_order_idx" ON "pages_blocks_announcements" USING btree ("_order");
  CREATE INDEX "pages_blocks_announcements_parent_id_idx" ON "pages_blocks_announcements" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_announcements_path_idx" ON "pages_blocks_announcements" USING btree ("_path");
  CREATE INDEX "pages_blocks_program_order_idx" ON "pages_blocks_program" USING btree ("_order");
  CREATE INDEX "pages_blocks_program_parent_id_idx" ON "pages_blocks_program" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_program_path_idx" ON "pages_blocks_program" USING btree ("_path");
  CREATE INDEX "pages_blocks_program_event_idx" ON "pages_blocks_program" USING btree ("event_id");
  CREATE INDEX "pages_blocks_gi_products_order_idx" ON "pages_blocks_gi_products" USING btree ("_order");
  CREATE INDEX "pages_blocks_gi_products_parent_id_idx" ON "pages_blocks_gi_products" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_gi_products_path_idx" ON "pages_blocks_gi_products" USING btree ("_path");
  CREATE INDEX "pages_blocks_competition_categories_order_idx" ON "pages_blocks_competition_categories" USING btree ("_order");
  CREATE INDEX "pages_blocks_competition_categories_parent_id_idx" ON "pages_blocks_competition_categories" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_competition_prizes_order_idx" ON "pages_blocks_competition_prizes" USING btree ("_order");
  CREATE INDEX "pages_blocks_competition_prizes_parent_id_idx" ON "pages_blocks_competition_prizes" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_competition_rules_order_idx" ON "pages_blocks_competition_rules" USING btree ("_order");
  CREATE INDEX "pages_blocks_competition_rules_parent_id_idx" ON "pages_blocks_competition_rules" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_competition_order_idx" ON "pages_blocks_competition" USING btree ("_order");
  CREATE INDEX "pages_blocks_competition_parent_id_idx" ON "pages_blocks_competition" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_competition_path_idx" ON "pages_blocks_competition" USING btree ("_path");
  CREATE INDEX "pages_blocks_competition_poster_idx" ON "pages_blocks_competition" USING btree ("poster_id");
  CREATE INDEX "pages_blocks_document_list_order_idx" ON "pages_blocks_document_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_document_list_parent_id_idx" ON "pages_blocks_document_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_document_list_path_idx" ON "pages_blocks_document_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_contact_map_order_idx" ON "pages_blocks_contact_map" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_map_parent_id_idx" ON "pages_blocks_contact_map" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_map_path_idx" ON "pages_blocks_contact_map" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_header_image_idx" ON "pages" USING btree ("header_image_id");
  CREATE INDEX "pages_seo_seo_image_idx" ON "pages" USING btree ("seo_image_id");
  CREATE INDEX "pages_updated_by_idx" ON "pages" USING btree ("updated_by_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_pages_id_idx" ON "pages_rels" USING btree ("pages_id");
  CREATE INDEX "pages_rels_events_id_idx" ON "pages_rels" USING btree ("events_id");
  CREATE INDEX "pages_rels_news_id_idx" ON "pages_rels" USING btree ("news_id");
  CREATE INDEX "pages_rels_media_id_idx" ON "pages_rels" USING btree ("media_id");
  CREATE INDEX "pages_rels_announcements_id_idx" ON "pages_rels" USING btree ("announcements_id");
  CREATE INDEX "pages_rels_documents_id_idx" ON "pages_rels" USING btree ("documents_id");
  CREATE INDEX "_pages_v_blocks_hero_buttons_order_idx" ON "_pages_v_blocks_hero_buttons" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_buttons_parent_id_idx" ON "_pages_v_blocks_hero_buttons" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_media_idx" ON "_pages_v_blocks_hero" USING btree ("media_id");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_text_order_idx" ON "_pages_v_blocks_image_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_text_parent_id_idx" ON "_pages_v_blocks_image_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_text_path_idx" ON "_pages_v_blocks_image_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_text_image_idx" ON "_pages_v_blocks_image_text" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_stats_items_order_idx" ON "_pages_v_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_items_parent_id_idx" ON "_pages_v_blocks_stats_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_order_idx" ON "_pages_v_blocks_stats" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_parent_id_idx" ON "_pages_v_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_path_idx" ON "_pages_v_blocks_stats" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_card_grid_cards_order_idx" ON "_pages_v_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_card_grid_cards_parent_id_idx" ON "_pages_v_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_card_grid_cards_image_idx" ON "_pages_v_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_card_grid_order_idx" ON "_pages_v_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_card_grid_parent_id_idx" ON "_pages_v_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_card_grid_path_idx" ON "_pages_v_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_gallery_order_idx" ON "_pages_v_blocks_gallery" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_gallery_parent_id_idx" ON "_pages_v_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_gallery_path_idx" ON "_pages_v_blocks_gallery" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_collage_labels_order_idx" ON "_pages_v_blocks_collage_labels" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_collage_labels_parent_id_idx" ON "_pages_v_blocks_collage_labels" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_collage_order_idx" ON "_pages_v_blocks_collage" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_collage_parent_id_idx" ON "_pages_v_blocks_collage" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_collage_path_idx" ON "_pages_v_blocks_collage" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_video_order_idx" ON "_pages_v_blocks_video" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_video_parent_id_idx" ON "_pages_v_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_video_path_idx" ON "_pages_v_blocks_video" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_video_file_idx" ON "_pages_v_blocks_video" USING btree ("file_id");
  CREATE INDEX "_pages_v_blocks_video_poster_idx" ON "_pages_v_blocks_video" USING btree ("poster_id");
  CREATE INDEX "_pages_v_blocks_cta_order_idx" ON "_pages_v_blocks_cta" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_parent_id_idx" ON "_pages_v_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_path_idx" ON "_pages_v_blocks_cta" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_events_list_order_idx" ON "_pages_v_blocks_events_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_events_list_parent_id_idx" ON "_pages_v_blocks_events_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_events_list_path_idx" ON "_pages_v_blocks_events_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_news_list_order_idx" ON "_pages_v_blocks_news_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_news_list_parent_id_idx" ON "_pages_v_blocks_news_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_news_list_path_idx" ON "_pages_v_blocks_news_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_announcements_order_idx" ON "_pages_v_blocks_announcements" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_announcements_parent_id_idx" ON "_pages_v_blocks_announcements" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_announcements_path_idx" ON "_pages_v_blocks_announcements" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_program_order_idx" ON "_pages_v_blocks_program" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_program_parent_id_idx" ON "_pages_v_blocks_program" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_program_path_idx" ON "_pages_v_blocks_program" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_program_event_idx" ON "_pages_v_blocks_program" USING btree ("event_id");
  CREATE INDEX "_pages_v_blocks_gi_products_order_idx" ON "_pages_v_blocks_gi_products" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_gi_products_parent_id_idx" ON "_pages_v_blocks_gi_products" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_gi_products_path_idx" ON "_pages_v_blocks_gi_products" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_competition_categories_order_idx" ON "_pages_v_blocks_competition_categories" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_competition_categories_parent_id_idx" ON "_pages_v_blocks_competition_categories" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_competition_prizes_order_idx" ON "_pages_v_blocks_competition_prizes" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_competition_prizes_parent_id_idx" ON "_pages_v_blocks_competition_prizes" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_competition_rules_order_idx" ON "_pages_v_blocks_competition_rules" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_competition_rules_parent_id_idx" ON "_pages_v_blocks_competition_rules" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_competition_order_idx" ON "_pages_v_blocks_competition" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_competition_parent_id_idx" ON "_pages_v_blocks_competition" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_competition_path_idx" ON "_pages_v_blocks_competition" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_competition_poster_idx" ON "_pages_v_blocks_competition" USING btree ("poster_id");
  CREATE INDEX "_pages_v_blocks_document_list_order_idx" ON "_pages_v_blocks_document_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_document_list_parent_id_idx" ON "_pages_v_blocks_document_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_document_list_path_idx" ON "_pages_v_blocks_document_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_contact_map_order_idx" ON "_pages_v_blocks_contact_map" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_map_parent_id_idx" ON "_pages_v_blocks_contact_map" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_map_path_idx" ON "_pages_v_blocks_contact_map" USING btree ("_path");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_header_image_idx" ON "_pages_v" USING btree ("version_header_image_id");
  CREATE INDEX "_pages_v_version_seo_version_seo_image_idx" ON "_pages_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_pages_v_version_version_updated_by_idx" ON "_pages_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_pages_id_idx" ON "_pages_v_rels" USING btree ("pages_id");
  CREATE INDEX "_pages_v_rels_events_id_idx" ON "_pages_v_rels" USING btree ("events_id");
  CREATE INDEX "_pages_v_rels_news_id_idx" ON "_pages_v_rels" USING btree ("news_id");
  CREATE INDEX "_pages_v_rels_media_id_idx" ON "_pages_v_rels" USING btree ("media_id");
  CREATE INDEX "_pages_v_rels_announcements_id_idx" ON "_pages_v_rels" USING btree ("announcements_id");
  CREATE INDEX "_pages_v_rels_documents_id_idx" ON "_pages_v_rels" USING btree ("documents_id");
  CREATE INDEX "events_program_order_idx" ON "events_program" USING btree ("_order");
  CREATE INDEX "events_program_parent_id_idx" ON "events_program" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_hero_buttons_order_idx" ON "events_blocks_hero_buttons" USING btree ("_order");
  CREATE INDEX "events_blocks_hero_buttons_parent_id_idx" ON "events_blocks_hero_buttons" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_hero_order_idx" ON "events_blocks_hero" USING btree ("_order");
  CREATE INDEX "events_blocks_hero_parent_id_idx" ON "events_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_hero_path_idx" ON "events_blocks_hero" USING btree ("_path");
  CREATE INDEX "events_blocks_hero_media_idx" ON "events_blocks_hero" USING btree ("media_id");
  CREATE INDEX "events_blocks_rich_text_order_idx" ON "events_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "events_blocks_rich_text_parent_id_idx" ON "events_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_rich_text_path_idx" ON "events_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "events_blocks_image_text_order_idx" ON "events_blocks_image_text" USING btree ("_order");
  CREATE INDEX "events_blocks_image_text_parent_id_idx" ON "events_blocks_image_text" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_image_text_path_idx" ON "events_blocks_image_text" USING btree ("_path");
  CREATE INDEX "events_blocks_image_text_image_idx" ON "events_blocks_image_text" USING btree ("image_id");
  CREATE INDEX "events_blocks_stats_items_order_idx" ON "events_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "events_blocks_stats_items_parent_id_idx" ON "events_blocks_stats_items" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_stats_order_idx" ON "events_blocks_stats" USING btree ("_order");
  CREATE INDEX "events_blocks_stats_parent_id_idx" ON "events_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_stats_path_idx" ON "events_blocks_stats" USING btree ("_path");
  CREATE INDEX "events_blocks_card_grid_cards_order_idx" ON "events_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "events_blocks_card_grid_cards_parent_id_idx" ON "events_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_card_grid_cards_image_idx" ON "events_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "events_blocks_card_grid_order_idx" ON "events_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "events_blocks_card_grid_parent_id_idx" ON "events_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_card_grid_path_idx" ON "events_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "events_blocks_gallery_order_idx" ON "events_blocks_gallery" USING btree ("_order");
  CREATE INDEX "events_blocks_gallery_parent_id_idx" ON "events_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_gallery_path_idx" ON "events_blocks_gallery" USING btree ("_path");
  CREATE INDEX "events_blocks_collage_labels_order_idx" ON "events_blocks_collage_labels" USING btree ("_order");
  CREATE INDEX "events_blocks_collage_labels_parent_id_idx" ON "events_blocks_collage_labels" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_collage_order_idx" ON "events_blocks_collage" USING btree ("_order");
  CREATE INDEX "events_blocks_collage_parent_id_idx" ON "events_blocks_collage" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_collage_path_idx" ON "events_blocks_collage" USING btree ("_path");
  CREATE INDEX "events_blocks_video_order_idx" ON "events_blocks_video" USING btree ("_order");
  CREATE INDEX "events_blocks_video_parent_id_idx" ON "events_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_video_path_idx" ON "events_blocks_video" USING btree ("_path");
  CREATE INDEX "events_blocks_video_file_idx" ON "events_blocks_video" USING btree ("file_id");
  CREATE INDEX "events_blocks_video_poster_idx" ON "events_blocks_video" USING btree ("poster_id");
  CREATE INDEX "events_blocks_cta_order_idx" ON "events_blocks_cta" USING btree ("_order");
  CREATE INDEX "events_blocks_cta_parent_id_idx" ON "events_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_cta_path_idx" ON "events_blocks_cta" USING btree ("_path");
  CREATE INDEX "events_blocks_events_list_order_idx" ON "events_blocks_events_list" USING btree ("_order");
  CREATE INDEX "events_blocks_events_list_parent_id_idx" ON "events_blocks_events_list" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_events_list_path_idx" ON "events_blocks_events_list" USING btree ("_path");
  CREATE INDEX "events_blocks_news_list_order_idx" ON "events_blocks_news_list" USING btree ("_order");
  CREATE INDEX "events_blocks_news_list_parent_id_idx" ON "events_blocks_news_list" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_news_list_path_idx" ON "events_blocks_news_list" USING btree ("_path");
  CREATE INDEX "events_blocks_announcements_order_idx" ON "events_blocks_announcements" USING btree ("_order");
  CREATE INDEX "events_blocks_announcements_parent_id_idx" ON "events_blocks_announcements" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_announcements_path_idx" ON "events_blocks_announcements" USING btree ("_path");
  CREATE INDEX "events_blocks_program_order_idx" ON "events_blocks_program" USING btree ("_order");
  CREATE INDEX "events_blocks_program_parent_id_idx" ON "events_blocks_program" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_program_path_idx" ON "events_blocks_program" USING btree ("_path");
  CREATE INDEX "events_blocks_program_event_idx" ON "events_blocks_program" USING btree ("event_id");
  CREATE INDEX "events_blocks_gi_products_order_idx" ON "events_blocks_gi_products" USING btree ("_order");
  CREATE INDEX "events_blocks_gi_products_parent_id_idx" ON "events_blocks_gi_products" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_gi_products_path_idx" ON "events_blocks_gi_products" USING btree ("_path");
  CREATE INDEX "events_blocks_competition_categories_order_idx" ON "events_blocks_competition_categories" USING btree ("_order");
  CREATE INDEX "events_blocks_competition_categories_parent_id_idx" ON "events_blocks_competition_categories" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_competition_prizes_order_idx" ON "events_blocks_competition_prizes" USING btree ("_order");
  CREATE INDEX "events_blocks_competition_prizes_parent_id_idx" ON "events_blocks_competition_prizes" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_competition_rules_order_idx" ON "events_blocks_competition_rules" USING btree ("_order");
  CREATE INDEX "events_blocks_competition_rules_parent_id_idx" ON "events_blocks_competition_rules" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_competition_order_idx" ON "events_blocks_competition" USING btree ("_order");
  CREATE INDEX "events_blocks_competition_parent_id_idx" ON "events_blocks_competition" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_competition_path_idx" ON "events_blocks_competition" USING btree ("_path");
  CREATE INDEX "events_blocks_competition_poster_idx" ON "events_blocks_competition" USING btree ("poster_id");
  CREATE INDEX "events_blocks_document_list_order_idx" ON "events_blocks_document_list" USING btree ("_order");
  CREATE INDEX "events_blocks_document_list_parent_id_idx" ON "events_blocks_document_list" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_document_list_path_idx" ON "events_blocks_document_list" USING btree ("_path");
  CREATE INDEX "events_blocks_contact_map_order_idx" ON "events_blocks_contact_map" USING btree ("_order");
  CREATE INDEX "events_blocks_contact_map_parent_id_idx" ON "events_blocks_contact_map" USING btree ("_parent_id");
  CREATE INDEX "events_blocks_contact_map_path_idx" ON "events_blocks_contact_map" USING btree ("_path");
  CREATE UNIQUE INDEX "events_slug_idx" ON "events" USING btree ("slug");
  CREATE INDEX "events_cover_image_idx" ON "events" USING btree ("cover_image_id");
  CREATE INDEX "events_seo_seo_image_idx" ON "events" USING btree ("seo_image_id");
  CREATE INDEX "events_updated_by_idx" ON "events" USING btree ("updated_by_id");
  CREATE INDEX "events_updated_at_idx" ON "events" USING btree ("updated_at");
  CREATE INDEX "events_created_at_idx" ON "events" USING btree ("created_at");
  CREATE INDEX "events__status_idx" ON "events" USING btree ("_status");
  CREATE INDEX "events_rels_order_idx" ON "events_rels" USING btree ("order");
  CREATE INDEX "events_rels_parent_idx" ON "events_rels" USING btree ("parent_id");
  CREATE INDEX "events_rels_path_idx" ON "events_rels" USING btree ("path");
  CREATE INDEX "events_rels_pages_id_idx" ON "events_rels" USING btree ("pages_id");
  CREATE INDEX "events_rels_events_id_idx" ON "events_rels" USING btree ("events_id");
  CREATE INDEX "events_rels_news_id_idx" ON "events_rels" USING btree ("news_id");
  CREATE INDEX "events_rels_media_id_idx" ON "events_rels" USING btree ("media_id");
  CREATE INDEX "events_rels_announcements_id_idx" ON "events_rels" USING btree ("announcements_id");
  CREATE INDEX "events_rels_documents_id_idx" ON "events_rels" USING btree ("documents_id");
  CREATE INDEX "_events_v_version_program_order_idx" ON "_events_v_version_program" USING btree ("_order");
  CREATE INDEX "_events_v_version_program_parent_id_idx" ON "_events_v_version_program" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_hero_buttons_order_idx" ON "_events_v_blocks_hero_buttons" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_hero_buttons_parent_id_idx" ON "_events_v_blocks_hero_buttons" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_hero_order_idx" ON "_events_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_hero_parent_id_idx" ON "_events_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_hero_path_idx" ON "_events_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_hero_media_idx" ON "_events_v_blocks_hero" USING btree ("media_id");
  CREATE INDEX "_events_v_blocks_rich_text_order_idx" ON "_events_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_rich_text_parent_id_idx" ON "_events_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_rich_text_path_idx" ON "_events_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_image_text_order_idx" ON "_events_v_blocks_image_text" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_image_text_parent_id_idx" ON "_events_v_blocks_image_text" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_image_text_path_idx" ON "_events_v_blocks_image_text" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_image_text_image_idx" ON "_events_v_blocks_image_text" USING btree ("image_id");
  CREATE INDEX "_events_v_blocks_stats_items_order_idx" ON "_events_v_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_stats_items_parent_id_idx" ON "_events_v_blocks_stats_items" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_stats_order_idx" ON "_events_v_blocks_stats" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_stats_parent_id_idx" ON "_events_v_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_stats_path_idx" ON "_events_v_blocks_stats" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_card_grid_cards_order_idx" ON "_events_v_blocks_card_grid_cards" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_card_grid_cards_parent_id_idx" ON "_events_v_blocks_card_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_card_grid_cards_image_idx" ON "_events_v_blocks_card_grid_cards" USING btree ("image_id");
  CREATE INDEX "_events_v_blocks_card_grid_order_idx" ON "_events_v_blocks_card_grid" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_card_grid_parent_id_idx" ON "_events_v_blocks_card_grid" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_card_grid_path_idx" ON "_events_v_blocks_card_grid" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_gallery_order_idx" ON "_events_v_blocks_gallery" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_gallery_parent_id_idx" ON "_events_v_blocks_gallery" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_gallery_path_idx" ON "_events_v_blocks_gallery" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_collage_labels_order_idx" ON "_events_v_blocks_collage_labels" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_collage_labels_parent_id_idx" ON "_events_v_blocks_collage_labels" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_collage_order_idx" ON "_events_v_blocks_collage" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_collage_parent_id_idx" ON "_events_v_blocks_collage" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_collage_path_idx" ON "_events_v_blocks_collage" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_video_order_idx" ON "_events_v_blocks_video" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_video_parent_id_idx" ON "_events_v_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_video_path_idx" ON "_events_v_blocks_video" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_video_file_idx" ON "_events_v_blocks_video" USING btree ("file_id");
  CREATE INDEX "_events_v_blocks_video_poster_idx" ON "_events_v_blocks_video" USING btree ("poster_id");
  CREATE INDEX "_events_v_blocks_cta_order_idx" ON "_events_v_blocks_cta" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_cta_parent_id_idx" ON "_events_v_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_cta_path_idx" ON "_events_v_blocks_cta" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_events_list_order_idx" ON "_events_v_blocks_events_list" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_events_list_parent_id_idx" ON "_events_v_blocks_events_list" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_events_list_path_idx" ON "_events_v_blocks_events_list" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_news_list_order_idx" ON "_events_v_blocks_news_list" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_news_list_parent_id_idx" ON "_events_v_blocks_news_list" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_news_list_path_idx" ON "_events_v_blocks_news_list" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_announcements_order_idx" ON "_events_v_blocks_announcements" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_announcements_parent_id_idx" ON "_events_v_blocks_announcements" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_announcements_path_idx" ON "_events_v_blocks_announcements" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_program_order_idx" ON "_events_v_blocks_program" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_program_parent_id_idx" ON "_events_v_blocks_program" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_program_path_idx" ON "_events_v_blocks_program" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_program_event_idx" ON "_events_v_blocks_program" USING btree ("event_id");
  CREATE INDEX "_events_v_blocks_gi_products_order_idx" ON "_events_v_blocks_gi_products" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_gi_products_parent_id_idx" ON "_events_v_blocks_gi_products" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_gi_products_path_idx" ON "_events_v_blocks_gi_products" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_competition_categories_order_idx" ON "_events_v_blocks_competition_categories" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_competition_categories_parent_id_idx" ON "_events_v_blocks_competition_categories" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_competition_prizes_order_idx" ON "_events_v_blocks_competition_prizes" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_competition_prizes_parent_id_idx" ON "_events_v_blocks_competition_prizes" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_competition_rules_order_idx" ON "_events_v_blocks_competition_rules" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_competition_rules_parent_id_idx" ON "_events_v_blocks_competition_rules" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_competition_order_idx" ON "_events_v_blocks_competition" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_competition_parent_id_idx" ON "_events_v_blocks_competition" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_competition_path_idx" ON "_events_v_blocks_competition" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_competition_poster_idx" ON "_events_v_blocks_competition" USING btree ("poster_id");
  CREATE INDEX "_events_v_blocks_document_list_order_idx" ON "_events_v_blocks_document_list" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_document_list_parent_id_idx" ON "_events_v_blocks_document_list" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_document_list_path_idx" ON "_events_v_blocks_document_list" USING btree ("_path");
  CREATE INDEX "_events_v_blocks_contact_map_order_idx" ON "_events_v_blocks_contact_map" USING btree ("_order");
  CREATE INDEX "_events_v_blocks_contact_map_parent_id_idx" ON "_events_v_blocks_contact_map" USING btree ("_parent_id");
  CREATE INDEX "_events_v_blocks_contact_map_path_idx" ON "_events_v_blocks_contact_map" USING btree ("_path");
  CREATE INDEX "_events_v_parent_idx" ON "_events_v" USING btree ("parent_id");
  CREATE INDEX "_events_v_version_version_slug_idx" ON "_events_v" USING btree ("version_slug");
  CREATE INDEX "_events_v_version_version_cover_image_idx" ON "_events_v" USING btree ("version_cover_image_id");
  CREATE INDEX "_events_v_version_seo_version_seo_image_idx" ON "_events_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_events_v_version_version_updated_by_idx" ON "_events_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_events_v_version_version_updated_at_idx" ON "_events_v" USING btree ("version_updated_at");
  CREATE INDEX "_events_v_version_version_created_at_idx" ON "_events_v" USING btree ("version_created_at");
  CREATE INDEX "_events_v_version_version__status_idx" ON "_events_v" USING btree ("version__status");
  CREATE INDEX "_events_v_created_at_idx" ON "_events_v" USING btree ("created_at");
  CREATE INDEX "_events_v_updated_at_idx" ON "_events_v" USING btree ("updated_at");
  CREATE INDEX "_events_v_latest_idx" ON "_events_v" USING btree ("latest");
  CREATE INDEX "_events_v_rels_order_idx" ON "_events_v_rels" USING btree ("order");
  CREATE INDEX "_events_v_rels_parent_idx" ON "_events_v_rels" USING btree ("parent_id");
  CREATE INDEX "_events_v_rels_path_idx" ON "_events_v_rels" USING btree ("path");
  CREATE INDEX "_events_v_rels_pages_id_idx" ON "_events_v_rels" USING btree ("pages_id");
  CREATE INDEX "_events_v_rels_events_id_idx" ON "_events_v_rels" USING btree ("events_id");
  CREATE INDEX "_events_v_rels_news_id_idx" ON "_events_v_rels" USING btree ("news_id");
  CREATE INDEX "_events_v_rels_media_id_idx" ON "_events_v_rels" USING btree ("media_id");
  CREATE INDEX "_events_v_rels_announcements_id_idx" ON "_events_v_rels" USING btree ("announcements_id");
  CREATE INDEX "_events_v_rels_documents_id_idx" ON "_events_v_rels" USING btree ("documents_id");
  CREATE UNIQUE INDEX "news_slug_idx" ON "news" USING btree ("slug");
  CREATE INDEX "news_cover_image_idx" ON "news" USING btree ("cover_image_id");
  CREATE INDEX "news_attachment_idx" ON "news" USING btree ("attachment_id");
  CREATE INDEX "news_related_event_idx" ON "news" USING btree ("related_event_id");
  CREATE INDEX "news_seo_seo_image_idx" ON "news" USING btree ("seo_image_id");
  CREATE INDEX "news_updated_by_idx" ON "news" USING btree ("updated_by_id");
  CREATE INDEX "news_updated_at_idx" ON "news" USING btree ("updated_at");
  CREATE INDEX "news_created_at_idx" ON "news" USING btree ("created_at");
  CREATE INDEX "news__status_idx" ON "news" USING btree ("_status");
  CREATE INDEX "news_rels_order_idx" ON "news_rels" USING btree ("order");
  CREATE INDEX "news_rels_parent_idx" ON "news_rels" USING btree ("parent_id");
  CREATE INDEX "news_rels_path_idx" ON "news_rels" USING btree ("path");
  CREATE INDEX "news_rels_pages_id_idx" ON "news_rels" USING btree ("pages_id");
  CREATE INDEX "news_rels_events_id_idx" ON "news_rels" USING btree ("events_id");
  CREATE INDEX "news_rels_news_id_idx" ON "news_rels" USING btree ("news_id");
  CREATE INDEX "_news_v_parent_idx" ON "_news_v" USING btree ("parent_id");
  CREATE INDEX "_news_v_version_version_slug_idx" ON "_news_v" USING btree ("version_slug");
  CREATE INDEX "_news_v_version_version_cover_image_idx" ON "_news_v" USING btree ("version_cover_image_id");
  CREATE INDEX "_news_v_version_version_attachment_idx" ON "_news_v" USING btree ("version_attachment_id");
  CREATE INDEX "_news_v_version_version_related_event_idx" ON "_news_v" USING btree ("version_related_event_id");
  CREATE INDEX "_news_v_version_seo_version_seo_image_idx" ON "_news_v" USING btree ("version_seo_image_id");
  CREATE INDEX "_news_v_version_version_updated_by_idx" ON "_news_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_news_v_version_version_updated_at_idx" ON "_news_v" USING btree ("version_updated_at");
  CREATE INDEX "_news_v_version_version_created_at_idx" ON "_news_v" USING btree ("version_created_at");
  CREATE INDEX "_news_v_version_version__status_idx" ON "_news_v" USING btree ("version__status");
  CREATE INDEX "_news_v_created_at_idx" ON "_news_v" USING btree ("created_at");
  CREATE INDEX "_news_v_updated_at_idx" ON "_news_v" USING btree ("updated_at");
  CREATE INDEX "_news_v_latest_idx" ON "_news_v" USING btree ("latest");
  CREATE INDEX "_news_v_rels_order_idx" ON "_news_v_rels" USING btree ("order");
  CREATE INDEX "_news_v_rels_parent_idx" ON "_news_v_rels" USING btree ("parent_id");
  CREATE INDEX "_news_v_rels_path_idx" ON "_news_v_rels" USING btree ("path");
  CREATE INDEX "_news_v_rels_pages_id_idx" ON "_news_v_rels" USING btree ("pages_id");
  CREATE INDEX "_news_v_rels_events_id_idx" ON "_news_v_rels" USING btree ("events_id");
  CREATE INDEX "_news_v_rels_news_id_idx" ON "_news_v_rels" USING btree ("news_id");
  CREATE INDEX "announcements_related_event_idx" ON "announcements" USING btree ("related_event_id");
  CREATE INDEX "announcements_updated_by_idx" ON "announcements" USING btree ("updated_by_id");
  CREATE INDEX "announcements_updated_at_idx" ON "announcements" USING btree ("updated_at");
  CREATE INDEX "announcements_created_at_idx" ON "announcements" USING btree ("created_at");
  CREATE INDEX "announcements__status_idx" ON "announcements" USING btree ("_status");
  CREATE INDEX "announcements_rels_order_idx" ON "announcements_rels" USING btree ("order");
  CREATE INDEX "announcements_rels_parent_idx" ON "announcements_rels" USING btree ("parent_id");
  CREATE INDEX "announcements_rels_path_idx" ON "announcements_rels" USING btree ("path");
  CREATE INDEX "announcements_rels_pages_id_idx" ON "announcements_rels" USING btree ("pages_id");
  CREATE INDEX "announcements_rels_events_id_idx" ON "announcements_rels" USING btree ("events_id");
  CREATE INDEX "announcements_rels_news_id_idx" ON "announcements_rels" USING btree ("news_id");
  CREATE INDEX "_announcements_v_parent_idx" ON "_announcements_v" USING btree ("parent_id");
  CREATE INDEX "_announcements_v_version_version_related_event_idx" ON "_announcements_v" USING btree ("version_related_event_id");
  CREATE INDEX "_announcements_v_version_version_updated_by_idx" ON "_announcements_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_announcements_v_version_version_updated_at_idx" ON "_announcements_v" USING btree ("version_updated_at");
  CREATE INDEX "_announcements_v_version_version_created_at_idx" ON "_announcements_v" USING btree ("version_created_at");
  CREATE INDEX "_announcements_v_version_version__status_idx" ON "_announcements_v" USING btree ("version__status");
  CREATE INDEX "_announcements_v_created_at_idx" ON "_announcements_v" USING btree ("created_at");
  CREATE INDEX "_announcements_v_updated_at_idx" ON "_announcements_v" USING btree ("updated_at");
  CREATE INDEX "_announcements_v_latest_idx" ON "_announcements_v" USING btree ("latest");
  CREATE INDEX "_announcements_v_rels_order_idx" ON "_announcements_v_rels" USING btree ("order");
  CREATE INDEX "_announcements_v_rels_parent_idx" ON "_announcements_v_rels" USING btree ("parent_id");
  CREATE INDEX "_announcements_v_rels_path_idx" ON "_announcements_v_rels" USING btree ("path");
  CREATE INDEX "_announcements_v_rels_pages_id_idx" ON "_announcements_v_rels" USING btree ("pages_id");
  CREATE INDEX "_announcements_v_rels_events_id_idx" ON "_announcements_v_rels" USING btree ("events_id");
  CREATE INDEX "_announcements_v_rels_news_id_idx" ON "_announcements_v_rels" USING btree ("news_id");
  CREATE INDEX "gi_products_updated_by_idx" ON "gi_products" USING btree ("updated_by_id");
  CREATE INDEX "gi_products_updated_at_idx" ON "gi_products" USING btree ("updated_at");
  CREATE INDEX "gi_products_created_at_idx" ON "gi_products" USING btree ("created_at");
  CREATE INDEX "gi_products__status_idx" ON "gi_products" USING btree ("_status");
  CREATE INDEX "_gi_products_v_parent_idx" ON "_gi_products_v" USING btree ("parent_id");
  CREATE INDEX "_gi_products_v_version_version_updated_by_idx" ON "_gi_products_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_gi_products_v_version_version_updated_at_idx" ON "_gi_products_v" USING btree ("version_updated_at");
  CREATE INDEX "_gi_products_v_version_version_created_at_idx" ON "_gi_products_v" USING btree ("version_created_at");
  CREATE INDEX "_gi_products_v_version_version__status_idx" ON "_gi_products_v" USING btree ("version__status");
  CREATE INDEX "_gi_products_v_created_at_idx" ON "_gi_products_v" USING btree ("created_at");
  CREATE INDEX "_gi_products_v_updated_at_idx" ON "_gi_products_v" USING btree ("updated_at");
  CREATE INDEX "_gi_products_v_latest_idx" ON "_gi_products_v" USING btree ("latest");
  CREATE INDEX "media_updated_by_idx" ON "media" USING btree ("updated_by_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_hero_sizes_hero_filename_idx" ON "media" USING btree ("sizes_hero_filename");
  CREATE INDEX "documents_updated_by_idx" ON "documents" USING btree ("updated_by_id");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_events_id_idx" ON "payload_locked_documents_rels" USING btree ("events_id");
  CREATE INDEX "payload_locked_documents_rels_news_id_idx" ON "payload_locked_documents_rels" USING btree ("news_id");
  CREATE INDEX "payload_locked_documents_rels_announcements_id_idx" ON "payload_locked_documents_rels" USING btree ("announcements_id");
  CREATE INDEX "payload_locked_documents_rels_gi_products_id_idx" ON "payload_locked_documents_rels" USING btree ("gi_products_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_menu_order_idx" ON "site_settings_menu" USING btree ("_order");
  CREATE INDEX "site_settings_menu_parent_id_idx" ON "site_settings_menu" USING btree ("_parent_id");
  CREATE INDEX "site_settings_footer_quick_links_order_idx" ON "site_settings_footer_quick_links" USING btree ("_order");
  CREATE INDEX "site_settings_footer_quick_links_parent_id_idx" ON "site_settings_footer_quick_links" USING btree ("_parent_id");
  CREATE INDEX "site_settings_socials_order_idx" ON "site_settings_socials" USING btree ("_order");
  CREATE INDEX "site_settings_socials_parent_id_idx" ON "site_settings_socials" USING btree ("_parent_id");
  CREATE INDEX "site_settings_sponsors_order_idx" ON "site_settings_sponsors" USING btree ("_order");
  CREATE INDEX "site_settings_sponsors_parent_id_idx" ON "site_settings_sponsors" USING btree ("_parent_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_updated_by_idx" ON "site_settings" USING btree ("updated_by_id");
  CREATE INDEX "site_settings__status_idx" ON "site_settings" USING btree ("_status");
  CREATE INDEX "site_settings_texts_order_parent" ON "site_settings_texts" USING btree ("order","parent_id");
  CREATE INDEX "site_settings_rels_order_idx" ON "site_settings_rels" USING btree ("order");
  CREATE INDEX "site_settings_rels_parent_idx" ON "site_settings_rels" USING btree ("parent_id");
  CREATE INDEX "site_settings_rels_path_idx" ON "site_settings_rels" USING btree ("path");
  CREATE INDEX "site_settings_rels_pages_id_idx" ON "site_settings_rels" USING btree ("pages_id");
  CREATE INDEX "site_settings_rels_events_id_idx" ON "site_settings_rels" USING btree ("events_id");
  CREATE INDEX "site_settings_rels_news_id_idx" ON "site_settings_rels" USING btree ("news_id");
  CREATE INDEX "site_settings_rels_media_id_idx" ON "site_settings_rels" USING btree ("media_id");
  CREATE INDEX "_site_settings_v_version_menu_order_idx" ON "_site_settings_v_version_menu" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_menu_parent_id_idx" ON "_site_settings_v_version_menu" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_footer_quick_links_order_idx" ON "_site_settings_v_version_footer_quick_links" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_footer_quick_links_parent_id_idx" ON "_site_settings_v_version_footer_quick_links" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_socials_order_idx" ON "_site_settings_v_version_socials" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_socials_parent_id_idx" ON "_site_settings_v_version_socials" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_sponsors_order_idx" ON "_site_settings_v_version_sponsors" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_sponsors_parent_id_idx" ON "_site_settings_v_version_sponsors" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_version_logo_idx" ON "_site_settings_v" USING btree ("version_logo_id");
  CREATE INDEX "_site_settings_v_version_version_updated_by_idx" ON "_site_settings_v" USING btree ("version_updated_by_id");
  CREATE INDEX "_site_settings_v_version_version__status_idx" ON "_site_settings_v" USING btree ("version__status");
  CREATE INDEX "_site_settings_v_created_at_idx" ON "_site_settings_v" USING btree ("created_at");
  CREATE INDEX "_site_settings_v_updated_at_idx" ON "_site_settings_v" USING btree ("updated_at");
  CREATE INDEX "_site_settings_v_latest_idx" ON "_site_settings_v" USING btree ("latest");
  CREATE INDEX "_site_settings_v_texts_order_parent" ON "_site_settings_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_site_settings_v_rels_order_idx" ON "_site_settings_v_rels" USING btree ("order");
  CREATE INDEX "_site_settings_v_rels_parent_idx" ON "_site_settings_v_rels" USING btree ("parent_id");
  CREATE INDEX "_site_settings_v_rels_path_idx" ON "_site_settings_v_rels" USING btree ("path");
  CREATE INDEX "_site_settings_v_rels_pages_id_idx" ON "_site_settings_v_rels" USING btree ("pages_id");
  CREATE INDEX "_site_settings_v_rels_events_id_idx" ON "_site_settings_v_rels" USING btree ("events_id");
  CREATE INDEX "_site_settings_v_rels_news_id_idx" ON "_site_settings_v_rels" USING btree ("news_id");
  CREATE INDEX "_site_settings_v_rels_media_id_idx" ON "_site_settings_v_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_hero_buttons" CASCADE;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_image_text" CASCADE;
  DROP TABLE "pages_blocks_stats_items" CASCADE;
  DROP TABLE "pages_blocks_stats" CASCADE;
  DROP TABLE "pages_blocks_card_grid_cards" CASCADE;
  DROP TABLE "pages_blocks_card_grid" CASCADE;
  DROP TABLE "pages_blocks_gallery" CASCADE;
  DROP TABLE "pages_blocks_collage_labels" CASCADE;
  DROP TABLE "pages_blocks_collage" CASCADE;
  DROP TABLE "pages_blocks_video" CASCADE;
  DROP TABLE "pages_blocks_cta" CASCADE;
  DROP TABLE "pages_blocks_events_list" CASCADE;
  DROP TABLE "pages_blocks_news_list" CASCADE;
  DROP TABLE "pages_blocks_announcements" CASCADE;
  DROP TABLE "pages_blocks_program" CASCADE;
  DROP TABLE "pages_blocks_gi_products" CASCADE;
  DROP TABLE "pages_blocks_competition_categories" CASCADE;
  DROP TABLE "pages_blocks_competition_prizes" CASCADE;
  DROP TABLE "pages_blocks_competition_rules" CASCADE;
  DROP TABLE "pages_blocks_competition" CASCADE;
  DROP TABLE "pages_blocks_document_list" CASCADE;
  DROP TABLE "pages_blocks_contact_map" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_buttons" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_image_text" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_items" CASCADE;
  DROP TABLE "_pages_v_blocks_stats" CASCADE;
  DROP TABLE "_pages_v_blocks_card_grid_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_card_grid" CASCADE;
  DROP TABLE "_pages_v_blocks_gallery" CASCADE;
  DROP TABLE "_pages_v_blocks_collage_labels" CASCADE;
  DROP TABLE "_pages_v_blocks_collage" CASCADE;
  DROP TABLE "_pages_v_blocks_video" CASCADE;
  DROP TABLE "_pages_v_blocks_cta" CASCADE;
  DROP TABLE "_pages_v_blocks_events_list" CASCADE;
  DROP TABLE "_pages_v_blocks_news_list" CASCADE;
  DROP TABLE "_pages_v_blocks_announcements" CASCADE;
  DROP TABLE "_pages_v_blocks_program" CASCADE;
  DROP TABLE "_pages_v_blocks_gi_products" CASCADE;
  DROP TABLE "_pages_v_blocks_competition_categories" CASCADE;
  DROP TABLE "_pages_v_blocks_competition_prizes" CASCADE;
  DROP TABLE "_pages_v_blocks_competition_rules" CASCADE;
  DROP TABLE "_pages_v_blocks_competition" CASCADE;
  DROP TABLE "_pages_v_blocks_document_list" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_map" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "events_program" CASCADE;
  DROP TABLE "events_blocks_hero_buttons" CASCADE;
  DROP TABLE "events_blocks_hero" CASCADE;
  DROP TABLE "events_blocks_rich_text" CASCADE;
  DROP TABLE "events_blocks_image_text" CASCADE;
  DROP TABLE "events_blocks_stats_items" CASCADE;
  DROP TABLE "events_blocks_stats" CASCADE;
  DROP TABLE "events_blocks_card_grid_cards" CASCADE;
  DROP TABLE "events_blocks_card_grid" CASCADE;
  DROP TABLE "events_blocks_gallery" CASCADE;
  DROP TABLE "events_blocks_collage_labels" CASCADE;
  DROP TABLE "events_blocks_collage" CASCADE;
  DROP TABLE "events_blocks_video" CASCADE;
  DROP TABLE "events_blocks_cta" CASCADE;
  DROP TABLE "events_blocks_events_list" CASCADE;
  DROP TABLE "events_blocks_news_list" CASCADE;
  DROP TABLE "events_blocks_announcements" CASCADE;
  DROP TABLE "events_blocks_program" CASCADE;
  DROP TABLE "events_blocks_gi_products" CASCADE;
  DROP TABLE "events_blocks_competition_categories" CASCADE;
  DROP TABLE "events_blocks_competition_prizes" CASCADE;
  DROP TABLE "events_blocks_competition_rules" CASCADE;
  DROP TABLE "events_blocks_competition" CASCADE;
  DROP TABLE "events_blocks_document_list" CASCADE;
  DROP TABLE "events_blocks_contact_map" CASCADE;
  DROP TABLE "events" CASCADE;
  DROP TABLE "events_rels" CASCADE;
  DROP TABLE "_events_v_version_program" CASCADE;
  DROP TABLE "_events_v_blocks_hero_buttons" CASCADE;
  DROP TABLE "_events_v_blocks_hero" CASCADE;
  DROP TABLE "_events_v_blocks_rich_text" CASCADE;
  DROP TABLE "_events_v_blocks_image_text" CASCADE;
  DROP TABLE "_events_v_blocks_stats_items" CASCADE;
  DROP TABLE "_events_v_blocks_stats" CASCADE;
  DROP TABLE "_events_v_blocks_card_grid_cards" CASCADE;
  DROP TABLE "_events_v_blocks_card_grid" CASCADE;
  DROP TABLE "_events_v_blocks_gallery" CASCADE;
  DROP TABLE "_events_v_blocks_collage_labels" CASCADE;
  DROP TABLE "_events_v_blocks_collage" CASCADE;
  DROP TABLE "_events_v_blocks_video" CASCADE;
  DROP TABLE "_events_v_blocks_cta" CASCADE;
  DROP TABLE "_events_v_blocks_events_list" CASCADE;
  DROP TABLE "_events_v_blocks_news_list" CASCADE;
  DROP TABLE "_events_v_blocks_announcements" CASCADE;
  DROP TABLE "_events_v_blocks_program" CASCADE;
  DROP TABLE "_events_v_blocks_gi_products" CASCADE;
  DROP TABLE "_events_v_blocks_competition_categories" CASCADE;
  DROP TABLE "_events_v_blocks_competition_prizes" CASCADE;
  DROP TABLE "_events_v_blocks_competition_rules" CASCADE;
  DROP TABLE "_events_v_blocks_competition" CASCADE;
  DROP TABLE "_events_v_blocks_document_list" CASCADE;
  DROP TABLE "_events_v_blocks_contact_map" CASCADE;
  DROP TABLE "_events_v" CASCADE;
  DROP TABLE "_events_v_rels" CASCADE;
  DROP TABLE "news" CASCADE;
  DROP TABLE "news_rels" CASCADE;
  DROP TABLE "_news_v" CASCADE;
  DROP TABLE "_news_v_rels" CASCADE;
  DROP TABLE "announcements" CASCADE;
  DROP TABLE "announcements_rels" CASCADE;
  DROP TABLE "_announcements_v" CASCADE;
  DROP TABLE "_announcements_v_rels" CASCADE;
  DROP TABLE "gi_products" CASCADE;
  DROP TABLE "_gi_products_v" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_menu" CASCADE;
  DROP TABLE "site_settings_footer_quick_links" CASCADE;
  DROP TABLE "site_settings_socials" CASCADE;
  DROP TABLE "site_settings_sponsors" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "site_settings_texts" CASCADE;
  DROP TABLE "site_settings_rels" CASCADE;
  DROP TABLE "_site_settings_v_version_menu" CASCADE;
  DROP TABLE "_site_settings_v_version_footer_quick_links" CASCADE;
  DROP TABLE "_site_settings_v_version_socials" CASCADE;
  DROP TABLE "_site_settings_v_version_sponsors" CASCADE;
  DROP TABLE "_site_settings_v" CASCADE;
  DROP TABLE "_site_settings_v_texts" CASCADE;
  DROP TABLE "_site_settings_v_rels" CASCADE;
  DROP TYPE "public"."enum_pages_blocks_hero_buttons_link_type";
  DROP TYPE "public"."enum_pages_blocks_hero_variant";
  DROP TYPE "public"."enum_pages_blocks_rich_text_width";
  DROP TYPE "public"."enum_pages_blocks_image_text_image_position";
  DROP TYPE "public"."enum_pages_blocks_image_text_link_type";
  DROP TYPE "public"."enum_pages_blocks_image_text_background";
  DROP TYPE "public"."enum_pages_blocks_card_grid_cards_link_type";
  DROP TYPE "public"."enum_pages_blocks_card_grid_style";
  DROP TYPE "public"."enum_pages_blocks_card_grid_footer_link_type";
  DROP TYPE "public"."enum_pages_blocks_gallery_source";
  DROP TYPE "public"."enum_pages_blocks_gallery_category";
  DROP TYPE "public"."enum_pages_blocks_video_source";
  DROP TYPE "public"."enum_pages_blocks_cta_button_type";
  DROP TYPE "public"."enum_pages_blocks_cta_background";
  DROP TYPE "public"."enum_pages_blocks_events_list_mode";
  DROP TYPE "public"."enum_pages_blocks_announcements_mode";
  DROP TYPE "public"."enum_pages_blocks_competition_application_deadline_tz";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_hero_buttons_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_hero_variant";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_width";
  DROP TYPE "public"."enum__pages_v_blocks_image_text_image_position";
  DROP TYPE "public"."enum__pages_v_blocks_image_text_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_image_text_background";
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_cards_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_style";
  DROP TYPE "public"."enum__pages_v_blocks_card_grid_footer_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_source";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_category";
  DROP TYPE "public"."enum__pages_v_blocks_video_source";
  DROP TYPE "public"."enum__pages_v_blocks_cta_button_type";
  DROP TYPE "public"."enum__pages_v_blocks_cta_background";
  DROP TYPE "public"."enum__pages_v_blocks_events_list_mode";
  DROP TYPE "public"."enum__pages_v_blocks_announcements_mode";
  DROP TYPE "public"."enum__pages_v_blocks_competition_application_deadline_tz";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum_events_blocks_hero_buttons_link_type";
  DROP TYPE "public"."enum_events_blocks_hero_variant";
  DROP TYPE "public"."enum_events_blocks_rich_text_width";
  DROP TYPE "public"."enum_events_blocks_image_text_image_position";
  DROP TYPE "public"."enum_events_blocks_image_text_link_type";
  DROP TYPE "public"."enum_events_blocks_image_text_background";
  DROP TYPE "public"."enum_events_blocks_card_grid_cards_link_type";
  DROP TYPE "public"."enum_events_blocks_card_grid_style";
  DROP TYPE "public"."enum_events_blocks_card_grid_footer_link_type";
  DROP TYPE "public"."enum_events_blocks_gallery_source";
  DROP TYPE "public"."enum_events_blocks_gallery_category";
  DROP TYPE "public"."enum_events_blocks_video_source";
  DROP TYPE "public"."enum_events_blocks_cta_button_type";
  DROP TYPE "public"."enum_events_blocks_cta_background";
  DROP TYPE "public"."enum_events_blocks_events_list_mode";
  DROP TYPE "public"."enum_events_blocks_announcements_mode";
  DROP TYPE "public"."enum_events_blocks_competition_application_deadline_tz";
  DROP TYPE "public"."enum_events_status";
  DROP TYPE "public"."enum__events_v_blocks_hero_buttons_link_type";
  DROP TYPE "public"."enum__events_v_blocks_hero_variant";
  DROP TYPE "public"."enum__events_v_blocks_rich_text_width";
  DROP TYPE "public"."enum__events_v_blocks_image_text_image_position";
  DROP TYPE "public"."enum__events_v_blocks_image_text_link_type";
  DROP TYPE "public"."enum__events_v_blocks_image_text_background";
  DROP TYPE "public"."enum__events_v_blocks_card_grid_cards_link_type";
  DROP TYPE "public"."enum__events_v_blocks_card_grid_style";
  DROP TYPE "public"."enum__events_v_blocks_card_grid_footer_link_type";
  DROP TYPE "public"."enum__events_v_blocks_gallery_source";
  DROP TYPE "public"."enum__events_v_blocks_gallery_category";
  DROP TYPE "public"."enum__events_v_blocks_video_source";
  DROP TYPE "public"."enum__events_v_blocks_cta_button_type";
  DROP TYPE "public"."enum__events_v_blocks_cta_background";
  DROP TYPE "public"."enum__events_v_blocks_events_list_mode";
  DROP TYPE "public"."enum__events_v_blocks_announcements_mode";
  DROP TYPE "public"."enum__events_v_blocks_competition_application_deadline_tz";
  DROP TYPE "public"."enum__events_v_version_status";
  DROP TYPE "public"."enum_news_cta_type";
  DROP TYPE "public"."enum_news_status";
  DROP TYPE "public"."enum__news_v_version_cta_type";
  DROP TYPE "public"."enum__news_v_version_status";
  DROP TYPE "public"."enum_announcements_deadline_tz";
  DROP TYPE "public"."enum_announcements_link_type";
  DROP TYPE "public"."enum_announcements_status";
  DROP TYPE "public"."enum__announcements_v_version_deadline_tz";
  DROP TYPE "public"."enum__announcements_v_version_link_type";
  DROP TYPE "public"."enum__announcements_v_version_status";
  DROP TYPE "public"."enum_gi_products_type";
  DROP TYPE "public"."enum_gi_products_registration_status";
  DROP TYPE "public"."enum_gi_products_group";
  DROP TYPE "public"."enum_gi_products_status";
  DROP TYPE "public"."enum__gi_products_v_version_type";
  DROP TYPE "public"."enum__gi_products_v_version_group";
  DROP TYPE "public"."enum__gi_products_v_version_status";
  DROP TYPE "public"."enum_media_category";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_site_settings_menu_link_type";
  DROP TYPE "public"."enum_site_settings_footer_quick_links_link_type";
  DROP TYPE "public"."enum_site_settings_socials_platform";
  DROP TYPE "public"."enum_site_settings_status";
  DROP TYPE "public"."enum__site_settings_v_version_menu_link_type";
  DROP TYPE "public"."enum__site_settings_v_version_footer_quick_links_link_type";
  DROP TYPE "public"."enum__site_settings_v_version_socials_platform";
  DROP TYPE "public"."enum__site_settings_v_version_status";`)
}
