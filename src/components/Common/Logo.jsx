// Helping Hands Foundation logo. Use the same Cloudinary asset everywhere the logo appears.
import { useApp } from "../../context/AppContext"
import { getActiveLogo, handleLogoError } from "../../lib/logo"

export default function Logo({ className = "", variant = "color" }) {
  const { globalSettings } = useApp() || {}
  const activeLogo = getActiveLogo(globalSettings?.headerLogoUrl)

  return (
    <img
      className={`object-contain drop-shadow-[0_4px_10px_rgba(6,29,73,0.24)] ${className}`}
      src={activeLogo}
      onError={handleLogoError}
      alt="Helping Hands Foundation logo"
      loading="eager"
      decoding="async"
    />
  )
}
