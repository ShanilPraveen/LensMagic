export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { env } = await import("./lib/env");
    if (env.app().PHOTO_SOURCE === "cloud") {
      env.database();
      env.cloudinary();
    }
  }
}
