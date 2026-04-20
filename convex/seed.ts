import { internalMutation } from "./_generated/server";
import { Id } from "./_generated/dataModel";
import { v } from "convex/values";

const SEED_PROMISES = [
  {
    title: "Minimálbér emelése 400 000 Ft-ra 2026-ig",
    description:
      "A TISZA párt vállalja, hogy a minimálbért 2026-os kormányzásuk első évéig 400 000 forintra emeli, hogy lépést tartson az inflációval és javítsa a munkavállalók életszínvonalát.",
    status: "in_progress" as const,
    sourceType: "program" as const,
    category: "Gazdaság",
    programReference: "43. oldal, 2.1 fejezet",
    tags: ["minimálbér", "munkavállalók", "gazdaság"],
  },
  {
    title: "Ingyenes bölcsőde és óvoda biztosítása minden gyermeknek",
    description:
      "Minden 0–6 éves gyermek számára ingyenes és minőségi bölcsődei, illetve óvodai ellátást biztosítanak, csökkentve a szülők anyagi terheit és javítva a nők munkaerő-piaci részvételét.",
    status: "not_started" as const,
    sourceType: "program" as const,
    category: "Oktatás",
    programReference: "67. oldal, 3.2 fejezet",
    tags: ["oktatás", "gyermekek", "ingyenes"],
  },
  {
    title: "Egészségügyi dolgozók bérének megduplázása",
    description:
      "Az egészségügyi szektorban dolgozók átlagbérét négy éven belül megduplázzák, hogy megállítsák az orvosok és ápolók elvándorlását és vonzóbbá tegyék a pályát.",
    status: "delayed" as const,
    sourceType: "program" as const,
    category: "Egészségügy",
    programReference: "89. oldal, 4.1 fejezet",
    tags: ["egészségügy", "béremelés", "orvosok"],
  },
  {
    title: "Korrupciós ügyek átfogó kivizsgálása",
    description:
      "Magyar Péter szerint az elmúlt 12 év korrupciós ügyeit mind kivizsgálják és a felelősöket bíróság elé állítják, visszaszerzik az elsikkasztott közpénzeket.",
    status: "in_progress" as const,
    sourceType: "statement" as const,
    category: "Jogállamiság",
    politician: "Magyar Péter",
    tags: ["korrupció", "jogállamiság", "átláthatóság"],
  },
  {
    title: "Napelemes program: 1 millió háztartás 2028-ig",
    description:
      "Állami támogatással 1 millió magyar háztartásra szerelnek napelemet 2028-ig, csökkentve az energiaszámlát és a CO₂-kibocsátást.",
    status: "not_started" as const,
    sourceType: "program" as const,
    category: "Környezet",
    programReference: "112. oldal, 5.3 fejezet",
    tags: ["napenergia", "klíma", "energiaátmenet"],
  },
  {
    title: "Vidéki vasúthálózat teljes felújítása",
    description:
      "10 éven belül a teljes vidéki vasúthálózatot felújítják és korszerűsítik, csökkentve a menetidőket és növelve a megbízhatóságot.",
    status: "not_started" as const,
    sourceType: "program" as const,
    category: "Infrastruktúra",
    programReference: "134. oldal, 6.1 fejezet",
    tags: ["vasút", "vidék", "közlekedés"],
  },
  {
    title: "EU-s forrásokhoz való hozzáférés helyreállítása",
    description:
      "Az EU által befagyasztott, mintegy 12 milliárd eurónyi forrás felszabadítása jogállamisági feltételek teljesítésével az első 100 napban.",
    status: "completed" as const,
    sourceType: "program" as const,
    category: "Európai Unió",
    programReference: "18. oldal, 1.2 fejezet",
    tags: ["EU", "uniós pénzek", "jogállamiság"],
  },
  {
    title: "Szabad sajtó és független médiahatóság",
    description:
      "A médiaszabályozást megreformálják, létrehoznak egy valóban független médiahatóságot, és megszüntetik az állami hirdetési pénzek pártpolitikai célú felhasználását.",
    status: "partial" as const,
    sourceType: "program" as const,
    category: "Sajtószabadság",
    programReference: "155. oldal, 7.4 fejezet",
    tags: ["média", "sajtószabadság", "demokrácia"],
  },
];

// SCHEMA-11: internal seed mutation — invoke via: npx convex run seed:seedDatabase '{}'
export const seedDatabase = internalMutation({
  args: { force: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const existing = await ctx.db.query("promises").take(1);
    if (existing.length > 0 && !args.force) {
      return { message: "Database already seeded. Pass {\"force\": true} to re-seed." };
    }

    const now = Date.now();
    const ids: Id<"promises">[] = [];

    for (const promise of SEED_PROMISES) {
      const id = await ctx.db.insert("promises", {
        ...promise,
        createdAt: now,
        updatedAt: now,
      });
      ids.push(id);
    }

    // Sample status updates for the first two promises that have non-default statuses
    await ctx.db.insert("statusUpdates", {
      promiseId: ids[0],
      previousStatus: "not_started",
      newStatus: "in_progress",
      note: "A kormány benyújtotta a minimálbér-emelési javaslatot az Országgyűlésnek.",
      updatedAt: now - 7 * 24 * 60 * 60 * 1000,
    });

    await ctx.db.insert("statusUpdates", {
      promiseId: ids[2],
      previousStatus: "not_started",
      newStatus: "delayed",
      note: "A béremelés finanszírozása nem szerepel a 2027-es költségvetési tervezetben.",
      updatedAt: now - 14 * 24 * 60 * 60 * 1000,
    });

    return { message: `Seeded ${ids.length} promises with sample status updates.` };
  },
});
