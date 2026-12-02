/**
 * Feature switches. Each feature is on by default; set VITE_FEATURE_<NAME>=false in .env (or the
 * build environment) to hide it. When off, the screen shows "coming soon" and its sub-routes redirect.
 */
export const features = {
  games: import.meta.env.VITE_FEATURE_GAMES !== "false",
};
