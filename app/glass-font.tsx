import './glass.css';

/**
 * The glass surfaces' stylesheet and face. Importing this file loads app/glass.css; <GlassFont /> loads Oxanium, the face of the
 * game's HUD, on the glass pages only (React puts the link in the head once, however many render it).
 */
export const OXANIUM_CSS = 'https://fonts.googleapis.com/css2?family=Oxanium:wght@400;500;600;700&display=swap';

export function GlassFont() {
  return (
    <>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href={OXANIUM_CSS} precedence="default" />
    </>
  );
}
