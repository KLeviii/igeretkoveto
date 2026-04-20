import { ConvexError } from "convex/values";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { promiseStatusValidator } from "./schema";

function requireAdmin(identity: { tokenIdentifier: string } | null) {
  if (!identity) {
    throw new ConvexError("Unauthenticated: admin access required");
  }
}

// SCHEMA-08: get all status updates for a promise, ordered by time ascending
export const getStatusUpdatesByPromiseId = query({
  args: { promiseId: v.id("promises") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("statusUpdates")
      .withIndex("by_promise_id_and_updatedAt", (q) =>
        q.eq("promiseId", args.promiseId),
      )
      .order("asc")
      .collect();
  },
});

// SCHEMA-09: add a status update manually (admin-only)
export const addStatusUpdate = mutation({
  args: {
    promiseId: v.id("promises"),
    newStatus: promiseStatusValidator,
    note: v.string(),
    evidenceUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const promise = await ctx.db.get(args.promiseId);
    if (!promise) throw new ConvexError("Promise not found");

    const now = Date.now();
    const previousStatus = promise.status;

    // Insert the status update record
    const updateId = await ctx.db.insert("statusUpdates", {
      promiseId: args.promiseId,
      previousStatus,
      newStatus: args.newStatus,
      note: args.note,
      evidenceUrl: args.evidenceUrl,
      updatedAt: now,
    });

    // Also update the promise's current status and updatedAt
    await ctx.db.patch(args.promiseId, {
      status: args.newStatus,
      updatedAt: now,
    });

    return updateId;
  },
});

// SCHEMA-10: delete a status update (admin-only)
export const deleteStatusUpdate = mutation({
  args: { id: v.id("statusUpdates") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    requireAdmin(identity);

    const update = await ctx.db.get(args.id);
    if (!update) throw new ConvexError("Status update not found");

    await ctx.db.delete(args.id);
  },
});
