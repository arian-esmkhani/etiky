export interface Banner { text: string; link: string }
export interface Slide { id: number; image: string; link: string }
export interface SiteContent { banner: Banner; slides: Slide[] }

// Uploaded images come from the backend, the defaults from /public
export const siteImage = (path: string) => (path.startsWith("/images/") ? `/api${path}` : path);