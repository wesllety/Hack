import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const videos = pgTable("videos", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  channelTitle: text("channel_title").notNull(),
  publishedAt: text("published_at").notNull(),
  viewCount: text("view_count"),
  likeCount: text("like_count"),
  commentCount: text("comment_count"),
  duration: text("duration"),
  thumbnail: text("thumbnail"),
  extractedAt: timestamp("extracted_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey(),
  videoId: varchar("video_id").references(() => videos.id).notNull(),
  authorDisplayName: text("author_display_name").notNull(),
  authorProfileImageUrl: text("author_profile_image_url"),
  textDisplay: text("text_display").notNull(),
  likeCount: integer("like_count").default(0),
  publishedAt: text("published_at").notNull(),
  totalReplyCount: integer("total_reply_count").default(0),
  parentId: varchar("parent_id"),
});

export const extractionJobs = pgTable("extraction_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: varchar("video_id").notNull(),
  status: text("status").notNull(), // 'pending', 'processing', 'completed', 'failed'
  progress: integer("progress").default(0),
  totalComments: integer("total_comments").default(0),
  processedComments: integer("processed_comments").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  error: text("error"),
});

export const insertVideoSchema = createInsertSchema(videos).omit({
  extractedAt: true,
});

export const insertCommentSchema = createInsertSchema(comments);

export const insertExtractionJobSchema = createInsertSchema(extractionJobs).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type Video = typeof videos.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type ExtractionJob = typeof extractionJobs.$inferSelect;
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type InsertExtractionJob = z.infer<typeof insertExtractionJobSchema>;

export const videoQuerySchema = z.object({
  url: z.string().min(1, "URL é obrigatória"),
});

export const commentsQuerySchema = z.object({
  videoId: z.string(),
  page: z.number().default(1),
  limit: z.number().default(20),
  sortBy: z.enum(['relevance', 'likes', 'newest', 'oldest']).default('relevance'),
  filter: z.enum(['all', 'replies', 'no-replies', 'high-likes']).default('all'),
  search: z.string().optional(),
});
