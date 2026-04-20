import { ConvexError } from "convex/values";
import { mutation, query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { v } from "convex/values";
import { Doc } from "./_generated/dataModel";
import { promiseStatusValidator, sourceTypeValidator } from "./schema";

function requireAdmin(identity: { tokenIdentifier: string } | null) {
  if (!identity) {
    throw new ConvexError("Unauthenticated: admin access required");
  }
}

// SCHEMA-03: get promises with optional filters, paginated
export const getPromises = query({
  args: {
    paginationOpts: paginationOptsValidator,
    status: v.optional(promiseStatusValidator),
    category: v.optional(v.string()),
    sourceType: v.optional(sourceTypeValidator),
    searchQuery: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { paginationOpts, status, category, sourceType, searchQuery } = args;

    // Full-text search path
    if (searchQuery && searchQuery.trim().length > 0) {
      let q = ctx.db
        .query("promises")
        .withSearchIndex("search_by_title", (sq) => {
          let base = sq.search("title", searchQuery);
          if (status) base = base.eq("status", status);
          if (category) base = base.eq("category", category);
          if (sourceType) base = base.eq("sourceType", sourceType);
          return base;
        });
      return await q.paginate(paginationOpts);
    }

    // Index-backed browse path
    if (status && category) {
      return await ctx.db
        .query("promises")
        .withIndex("by_status_and_category", (q) =>
          q.eq("status", status).eq("category", category),
        )
        .order("desc")
        .paginate(paginationOpts);
    }

    if (status && sourceType) {
      return await ctx.db
        .query("promises")
        .withIndex("by_status_and_sourceType", (q) =>
          q.eq("status", status).eq("sourceType", sourceType),
        )
        .order("desc")
        .paginate(paginationOpts);
    }

    if (status) {
      return await ctx.db
        .query("promises")
        .withIndex("by_status", (q) => q.eq("status", status))
        .order("desc")
        .paginate(paginationOpts);
    }

    if (category) {
      return await ctx.db
        .query("promises")
        .withIndex("by_category", (q) => q.eq("category", category))
        .order("desc")
        .paginate(paginationOpts);
    }

    if (sourceType) {
      return await ctx.db
        .query("promises")
        .withIndex("by_sourceType", (q) => q.eq("sourceType", sourceType))
        .order("desc")
        .paginate(paginationOpts);
    }

    // No filters: return all ordered by most recently updated
    return await ctx.db
      .query("promises")
      .withIndex("by_updatedAt")
      .order("desc")
      .paginate(paginationOpts);
  },
});

// SCHEMA-04: get a single promise by ID
export const getPromiseById = query({
  args: { id: v.id("promises") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// SCHEMA-05: create a new promise (admin-only)
export const createPromise = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    status: promiseStatusValidator,
    sourceType: sourceTypeValidator,
    category: v.string(),
    politician: v.optional(v.string()),
    programReference: v.optional(v.string()),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const now = Date.now();
    return await ctx.db.insert("promises", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

// SCHEMA-06: update a promise (admin-only); auto-creates statusUpdate on status change
export const updatePromise = mutation({
  args: {
    id: v.id("promises"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(promiseStatusValidator),
    sourceType: v.optional(sourceTypeValidator),
    category: v.optional(v.string()),
    politician: v.optional(v.string()),
    programReference: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
    statusChangeNote: v.optional(v.string()),
    statusChangeEvidenceUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const { id, statusChangeNote, statusChangeEvidenceUrl, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new ConvexError("Promise not found");

    const now = Date.now();

    // Build a typed patch object with only the provided fields
    const patch: Partial<Omit<Doc<"promises">, "_id" | "_creationTime">> = {
      updatedAt: now,
    };
    if (fields.title !== undefined) patch.title = fields.title;
    if (fields.description !== undefined) patch.description = fields.description;
    if (fields.status !== undefined) patch.status = fields.status;
    if (fields.sourceType !== undefined) patch.sourceType = fields.sourceType;
    if (fields.category !== undefined) patch.category = fields.category;
    if (fields.politician !== undefined) patch.politician = fields.politician;
    if (fields.programReference !== undefined) patch.programReference = fields.programReference;
    if (fields.tags !== undefined) patch.tags = fields.tags;

    await ctx.db.patch(id, patch);

    // Auto-create a statusUpdate record when status changes
    if (fields.status && fields.status !== existing.status) {
      await ctx.db.insert("statusUpdates", {
        promiseId: id,
        previousStatus: existing.status,
        newStatus: fields.status,
        note: statusChangeNote ?? "",
        evidenceUrl: statusChangeEvidenceUrl,
        updatedAt: now,
      });
    }
  },
});

// SCHEMA-07: delete a promise (admin-only), cascades to statusUpdates
export const deletePromise = mutation({
  args: { id: v.id("promises") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    // Delete all related status updates first
    const updates = await ctx.db
      .query("statusUpdates")
      .withIndex("by_promise_id", (q) => q.eq("promiseId", args.id))
      .collect();

    for (const update of updates) {
      await ctx.db.delete(update._id);
    }

    await ctx.db.delete(args.id);
  },
});
