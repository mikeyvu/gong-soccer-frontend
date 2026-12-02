/**
 * Feature switches, one per feature whose backend isn't live everywhere yet.
 * Off: the screen shows "coming soon" and its sub-routes redirect. Turn one on with
 * VITE_FEATURE_<NAME>=true in .env (or the build environment).
 */
export const features = {
  games: import.meta.env.VITE_FEATURE_GAMES === "true",
};
