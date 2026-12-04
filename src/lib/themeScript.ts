// Runs in <head> before the first paint (see layout.tsx): picks the saved mode,
// else the system setting, and sets <html data-theme>. No "use client" here, so the
// server layout can import this string.
export const THEME_SCRIPT = `try{var t=JSON.parse(localStorage.getItem("fc_theme"));if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}`;
