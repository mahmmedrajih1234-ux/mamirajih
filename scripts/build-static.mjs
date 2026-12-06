import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const dist = join(root, "dist");

async function readEnvFile(path) {
  try {
    const text = await readFile(path, "utf8");
    const values = {};
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);
      if (match) values[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
    }
    return values;
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

const rootFiles = [
  "restaurant-vip.html",
  "admin-account.html",
  "master-admin.html",
  "master-admin-login.html",
  "admin-login.html",
  "admin.html",
  "approved-orders.html",
  "book-room.html",
  "booking-status.html",
  "event-booking.html",
  "event-booking-detail.html",
  "event-admin-login.html",
  "event-admin.html",
  "event-hall.html",
  "event-request.html",
  "index.html",
  "order-status.html",
  "restaurant-menu.html",
  "restaurant-admin.html",
  "restaurant-admin-login.html",
  "restaurant-order.html",
  "restaurant.html",
  "room-booking.html",
  "stripe-cancel.html",
  "stripe-success.html",
];

const directories = ["admin", "admin-login", "assets", "book-room", "public", "restaurant-order", "src"];
const shouldCopy = (source) => !source.endsWith(".DS_Store");

await rm(dist, { force: true, recursive: true });
await mkdir(dist, { recursive: true });

for (const file of rootFiles) {
  if (existsSync(join(root, file))) {
    await cp(join(root, file), join(dist, file));
  }
}

for (const directory of directories) {
  if (existsSync(join(root, directory))) {
    await cp(join(root, directory), join(dist, directory), {
      filter: shouldCopy,
      recursive: true,
    });
  }
}

const env = {
  ...(await readEnvFile(join(root, ".env"))),
  ...(await readEnvFile(join(root, "src", ".env"))),
};
const supabaseUrl = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey =
  env.VITE_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

for (const file of rootFiles) {
  const outputPath = join(dist, file);
  if (!existsSync(outputPath)) continue;
  const html = await readFile(outputPath, "utf8");
  await writeFile(
    outputPath,
    html.replace(
      /window\.mami_SUPABASE_CONFIG\s*=\s*\{\s*url:\s*[^,}]*,\s*anonKey:\s*[^}]*\};/,
      `window.mami_SUPABASE_CONFIG = ${JSON.stringify({ url: supabaseUrl, anonKey: supabaseAnonKey })};`,
    ),
  );
}

console.log("Static mami Hotel site built to dist/");
