import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const promiseStatusValidator = v.union(
  v.literal("not_started"),
  v.literal("in_progress"),
  v.literal("completed"),
  v.literal("failed"),
  v.literal("delayed"),
  v.literal("partial"),
);

export const sourceTypeValidator = v.union(
  v.literal("program"),
  v.literal("statement"),
);

export default defineSchema({
  promises: defineTable({
    title: v.string(),
    description: v.string(),
    status: promiseStatusValidator,
    sourceType: sourceTypeValidator,
    category: v.string(),
    politician: v.optional(v.string()),
    programReference: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    tags: v.array(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_category", ["category"])
    .index("by_sourceType", ["sourceType"])
    .index("by_status_and_category", ["status", "category"])
    .index("by_status_and_sourceType", ["status", "sourceType"])
    .index("by_updatedAt", ["updatedAt"])
    .searchIndex("search_by_title", {
      searchField: "title",
      filterFields: ["status", "category", "sourceType"],
    }),

  statusUpdates: defineTable({
    promiseId: v.id("promises"),
    previousStatus: promiseStatusValidator,
    newStatus: promiseStatusValidator,
    note: v.string(),
    evidenceUrl: v.optional(v.string()),
    updatedAt: v.number(),
  })
    .index("by_promise_id", ["promiseId"])
    .index("by_promise_id_and_updatedAt", ["promiseId", "updatedAt"]),
});
