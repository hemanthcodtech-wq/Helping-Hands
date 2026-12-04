export const DEFAULT_LOGO_URL =
  "https://res.cloudinary.com/dwmjz9csc/image/upload/v1786889497/9ec8064b-61d9-4e70-897d-4790e9ea2cdf-removebg-preview_ogtw6d.png"

export function getActiveLogo(url, { corsSafe = false } = {}) {
  const fallback = corsSafe ? `${DEFAULT_LOGO_URL}?notaint=1` : DEFAULT_LOGO_URL
  if (typeof url !== "string") return fallback
  const trimmed = url.trim()
  return trimmed || fallback
}

export function handleLogoError(e, { corsSafe = false } = {}) {
  const fallback = corsSafe ? `${DEFAULT_LOGO_URL}?notaint=1` : DEFAULT_LOGO_URL
  if (e.currentTarget.src === fallback) return
  e.currentTarget.src = fallback
}
