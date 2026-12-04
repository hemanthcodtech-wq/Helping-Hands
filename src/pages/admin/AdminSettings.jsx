import { useState, useEffect } from "react"
import { Settings, Globe, ShieldCheck, Link2, Smartphone, MapPin, Image as ImageIcon, Save, CheckCircle2, Lock, AlertCircle, RotateCcw } from "lucide-react"
import API_BASE from "../../lib/api"
import { useApp } from "../../context/AppContext"
import { DEFAULT_LOGO_URL } from "../../lib/logo"

const EMPTY_FILES = {
  headerLogo: null,
  footerLogo: null,
  favicon: null,
  pwaIcon: null
}

const BRANDING_ASSETS = [
  {
    field: "headerLogo",
    urlKey: "headerLogoUrl",
    label: "Header Logo",
    accept: "image/*",
    boxClass: "h-24 w-48 rounded-2xl bg-gray-50",
    emptyTextClass: "text-text-light",
    emptyLabel: "Using Default Logo",
    supportsDefaultFallback: true
  },
  {
    field: "footerLogo",
    urlKey: "footerLogoUrl",
    label: "Footer Logo",
    accept: "image/*",
    boxClass: "h-24 w-48 rounded-2xl bg-teal-dark",
    emptyTextClass: "text-white/70",
    emptyLabel: "Using Default Logo",
    supportsDefaultFallback: true
  },
  {
    field: "favicon",
    urlKey: "faviconUrl",
    label: "Favicon (16x16 / 32x32)",
    accept: ".ico,.png,.svg",
    boxClass: "size-16 rounded-xl bg-gray-50",
    emptyTextClass: "text-text-light",
    emptyLabel: "None",
    supportsDefaultFallback: false
  }
]

export default function AdminSettings() {
  const { updateGlobalSettings } = useApp() || {}
  const [activeTab, setActiveTab] = useState("general")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [brokenPreviews, setBrokenPreviews] = useState({})
  const [fileInputKey, setFileInputKey] = useState(0)
  
  const [settings, setSettings] = useState({
    siteTitle: "",
    siteSubtitle: "",
    metaTitle: "",
    metaAuthor: "",
    websiteUrl: "",
    metaKeywords: "",
    metaDescription: "",
    organizationNameHindi: "",
    officialRegistrationInfo: "",
    panCardNumber: "",
    authorizedSignatoryName: "",
    authorizedSignatoryTitle: "",
    googleAnalyticsCode: "",
    facebookPixelCode: "",
    googleSearchConsoleVerification: "",
    facebookUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
    linkedinUrl: "",
    pwaEnable: false,
    pwaAppName: "",
    pwaShortName: "",
    contactEmail: "",
    contactPhonePrimary: "",
    contactPhoneSecondary: "",
    contactWorkingHours: "",
    contactFullAddress: "",
    googleMapEmbedUrl: "",
    headerLogoUrl: "",
    footerLogoUrl: "",
    faviconUrl: "",
    pwaIconUrl: "",
    coordCampaignsManagement: false,
    coordDonationsLedger: false,
    coordExpenseManager: false,
    coordAboutUs: false,
    coordEventsPortal: false,
    coordTestimonials: false,
    coordGallery: false,
    coordYoutube: false,
    coordAchievements: false,
    coordPartners: false,
    coordProjects: false,
    coordNews: false,
    coordDocuments: false,
    coordCertMembership: false,
    coordCertAppreciation: false,
    coordCertParticipation: false,
    coordCertVisitor: false,
    coordAppointmentLetters: false,
    coordLettersComposer: false,
    coordUsersAdmin: false,
    coordTeamAdmin: false,
    coordReviewVolunteers: false
  })

  const [files, setFiles] = useState(EMPTY_FILES)

  const [previews, setPreviews] = useState({
    headerLogo: "",
    footerLogo: "",
    favicon: "",
    pwaIcon: ""
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const syncPreviewsFromSettings = (s) => ({
    headerLogo: s.headerLogoUrl || "",
    footerLogo: s.footerLogoUrl || "",
    favicon: s.faviconUrl || "",
    pwaIcon: s.pwaIconUrl || ""
  })

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/settings`)
      const data = await res.json()
      if (data.success && data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }))
        setPreviews(syncPreviewsFromSettings(data.settings))
        setBrokenPreviews({})
      }
    } catch (err) {
      console.error(err)
      setError("Failed to load site settings.")
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }))
  }

  const handleFileChange = (e, field) => {
    const file = e.target.files[0]
    if (file) {
      setFiles((prev) => ({ ...prev, [field]: file }))
      setBrokenPreviews((prev) => ({ ...prev, [field]: "" }))
      const reader = new FileReader()
      reader.onloadend = () => setPreviews((prev) => ({ ...prev, [field]: reader.result }))
      reader.readAsDataURL(file)
    }
  }

  const handleAssetUrlChange = (field, urlKey, value) => {
    setSettings((prev) => ({ ...prev, [urlKey]: value }))
    setPreviews((prev) => ({ ...prev, [field]: value }))
    setFiles((prev) => ({ ...prev, [field]: null }))
    setBrokenPreviews((prev) => ({ ...prev, [field]: "" }))
  }

  const handleResetAsset = (field, urlKey) => {
    setSettings((prev) => ({ ...prev, [urlKey]: "" }))
    setPreviews((prev) => ({ ...prev, [field]: "" }))
    setFiles((prev) => ({ ...prev, [field]: null }))
    setBrokenPreviews((prev) => ({ ...prev, [field]: "" }))
    setFileInputKey((prev) => prev + 1)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSuccess(false)
    setError("")

    try {
      const formData = new FormData()
      formData.append("settingsData", JSON.stringify(settings))

      if (files.headerLogo) formData.append("headerLogo", files.headerLogo)
      if (files.footerLogo) formData.append("footerLogo", files.footerLogo)
      if (files.favicon) formData.append("favicon", files.favicon)
      if (files.pwaIcon) formData.append("pwaIcon", files.pwaIcon)

      const res = await fetch(`${API_BASE}/api/settings`, {
        method: "PUT",
        body: formData,
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update settings")
      }

      setSettings((prev) => ({ ...prev, ...data.settings }))
      setPreviews(syncPreviewsFromSettings(data.settings))
      setFiles(EMPTY_FILES)
      setBrokenPreviews({})
      setFileInputKey((prev) => prev + 1)
      updateGlobalSettings?.(data.settings)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      console.error(err)
      setError(err.message || "Failed to save settings. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: "general", label: "General & SEO", icon: Globe },
    { id: "official", label: "Official Docs", icon: ShieldCheck },
    { id: "tracking", label: "Tracking", icon: Settings },
    { id: "social", label: "Social Links", icon: Link2 },
    { id: "pwa", label: "PWA Settings", icon: Smartphone },
    { id: "contact", label: "Contact Info", icon: MapPin },
    { id: "branding", label: "Branding", icon: ImageIcon },
    { id: "coordinator_security", label: "Coordinator Security", icon: Lock },
  ]

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="size-10 animate-spin rounded-full border-4 border-border border-t-teal"></div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary">Site Configuration</h1>
          <p className="mt-2 text-text-light">Manage your NGO's basic information, SEO settings, and branding globally.</p>
        </div>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-teal px-5 py-2.5 font-bold text-white transition hover:bg-[#065f69] disabled:opacity-70"
        >
          {saving ? (
            <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : success ? (
            <><CheckCircle2 className="size-5" /> Saved!</>
          ) : (
            <><Save className="size-5" /> Save All Changes</>
          )}
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar Tabs */}
        <div className="w-full shrink-0 lg:w-64">
          <div className="sticky top-6 flex flex-col gap-1 rounded-2xl border border-border bg-card p-2 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all ${
                  activeTab === tab.id
                    ? "bg-teal/10 text-teal"
                    : "text-text-light hover:bg-background hover:text-primary"
                }`}
              >
                <tab.icon className={`size-4 ${activeTab === tab.id ? "text-teal" : "text-text-light"}`} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <form className="flex flex-col gap-6">
            
            {/* GENERAL & SEO */}
            {activeTab === "general" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-primary">General Information & SEO</h2>
                <div className="grid gap-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Site Title *</label>
                      <input type="text" name="siteTitle" value={settings.siteTitle} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Site Subtitle</label>
                      <input type="text" name="siteSubtitle" value={settings.siteSubtitle} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Meta Title (SEO) *</label>
                    <input type="text" name="metaTitle" value={settings.metaTitle} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Meta Author</label>
                      <input type="text" name="metaAuthor" value={settings.metaAuthor} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Website URL</label>
                      <input type="url" name="websiteUrl" value={settings.websiteUrl} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Meta Keywords</label>
                    <input type="text" name="metaKeywords" value={settings.metaKeywords} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" placeholder="e.g. NGO, Education, Health" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Meta Description</label>
                    <textarea name="metaDescription" value={settings.metaDescription} onChange={handleInputChange} rows="4" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-teal focus:outline-none"></textarea>
                  </div>
                </div>
              </div>
            )}

            {/* OFFICIAL DOCS */}
            {activeTab === "official" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-primary">Official Documents & Signatories</h2>
                <div className="grid gap-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Organization Name (Hindi)</label>
                      <input type="text" name="organizationNameHindi" value={settings.organizationNameHindi} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" placeholder="e.g. ग्लोबल इम्पैक्ट फाउंडेशन" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">PAN Card Number</label>
                      <input type="text" name="panCardNumber" value={settings.panCardNumber} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Official Registration Info (for Receipts & Certs)</label>
                    <input type="text" name="officialRegistrationInfo" value={settings.officialRegistrationInfo} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" placeholder="Reg: UP/2026/012345 | 12A: AABTJ1234AE20261" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Authorized Signatory Name</label>
                      <input type="text" name="authorizedSignatoryName" value={settings.authorizedSignatoryName} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Authorized Signatory Title</label>
                      <input type="text" name="authorizedSignatoryTitle" value={settings.authorizedSignatoryTitle} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" placeholder="e.g. Chairman / President" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TRACKING */}
            {activeTab === "tracking" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-primary">SEO & Tracking Integrations</h2>
                <div className="grid gap-5">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Google Analytics Tracking Code (Global Site Tag)</label>
                    <textarea name="googleAnalyticsCode" value={settings.googleAnalyticsCode} onChange={handleInputChange} rows="5" className="w-full rounded-xl border border-border bg-background px-4 py-3 font-mono text-xs text-text focus:border-teal focus:outline-none" placeholder="<script>...</script>"></textarea>
                    <p className="mt-1.5 text-[10px] text-muted-foreground">Include the complete script tag. Injected into page headers automatically.</p>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Facebook Pixel Tracking Code</label>
                    <textarea name="facebookPixelCode" value={settings.facebookPixelCode} onChange={handleInputChange} rows="5" className="w-full rounded-xl border border-border bg-background px-4 py-3 font-mono text-xs text-text focus:border-teal focus:outline-none" placeholder="<script>...</script>"></textarea>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Google Search Console Verification Meta Tag</label>
                    <input type="text" name="googleSearchConsoleVerification" value={settings.googleSearchConsoleVerification} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 font-mono text-xs text-text focus:border-teal focus:outline-none" placeholder='<meta name="google-site-verification" content="..." />' />
                  </div>
                </div>
              </div>
            )}

            {/* SOCIAL */}
            {activeTab === "social" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-primary">Social Media Links</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Facebook URL</label>
                    <input type="url" name="facebookUrl" value={settings.facebookUrl} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Instagram URL</label>
                    <input type="url" name="instagramUrl" value={settings.instagramUrl} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">YouTube URL</label>
                    <input type="url" name="youtubeUrl" value={settings.youtubeUrl} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">LinkedIn URL</label>
                    <input type="url" name="linkedinUrl" value={settings.linkedinUrl} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                  </div>
                </div>
              </div>
            )}

            {/* CONTACT */}
            {activeTab === "contact" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-primary">Contact Information</h2>
                <div className="grid gap-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Primary Email</label>
                      <input type="email" name="contactEmail" value={settings.contactEmail} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Working Hours</label>
                      <input type="text" name="contactWorkingHours" value={settings.contactWorkingHours} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Primary Phone</label>
                      <input type="text" name="contactPhonePrimary" value={settings.contactPhonePrimary} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">Secondary Phone (Optional)</label>
                      <input type="text" name="contactPhoneSecondary" value={settings.contactPhoneSecondary} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Full Address</label>
                    <textarea name="contactFullAddress" value={settings.contactFullAddress} onChange={handleInputChange} rows="2" className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-teal focus:outline-none"></textarea>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">Google Map Embed URL (iframe src)</label>
                    <textarea name="googleMapEmbedUrl" value={settings.googleMapEmbedUrl} onChange={handleInputChange} rows="4" className="w-full rounded-xl border border-border bg-background px-4 py-3 font-mono text-xs text-text focus:border-teal focus:outline-none"></textarea>
                  </div>
                </div>
              </div>
            )}

            {/* PWA */}
            {activeTab === "pwa" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-primary">Progressive Web App (PWA) Settings</h2>
                <div className="grid gap-5">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" id="pwaEnable" name="pwaEnable" checked={settings.pwaEnable} onChange={handleInputChange} className="size-5 cursor-pointer rounded text-teal focus:ring-teal" />
                    <label htmlFor="pwaEnable" className="cursor-pointer text-sm font-bold text-primary">Enable PWA Installability</label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">PWA App Name</label>
                      <input type="text" name="pwaAppName" value={settings.pwaAppName} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-primary">PWA Short Name</label>
                      <input type="text" name="pwaShortName" value={settings.pwaShortName} onChange={handleInputChange} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-teal focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-primary">PWA App Launcher Icon (512x512 recommended)</label>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-end gap-4">
                        {previews.pwaIcon && brokenPreviews.pwaIcon !== previews.pwaIcon ? (
                          <img
                            src={previews.pwaIcon}
                            alt="PWA Icon"
                            onError={() => setBrokenPreviews((prev) => ({ ...prev, pwaIcon: previews.pwaIcon }))}
                            className="size-16 rounded-2xl border border-border object-contain p-1 shadow-sm"
                          />
                        ) : previews.pwaIcon ? (
                          <div className="flex size-16 items-center justify-center rounded-2xl border border-amber-300 bg-amber-50 p-1 text-center text-[10px] font-semibold text-amber-800">
                            Broken URL
                          </div>
                        ) : null}
                        <input key={`pwaIcon-${fileInputKey}`} type="file" accept="image/png,image/jpeg" onChange={(e) => handleFileChange(e, "pwaIcon")} className="flex-1 rounded-xl border border-border bg-background px-4 py-2 text-sm" />
                        {(previews.pwaIcon || settings.pwaIconUrl) && (
                          <button type="button" onClick={() => handleResetAsset("pwaIcon", "pwaIconUrl")} className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-text-light hover:bg-background hover:text-primary">
                            <RotateCcw className="size-3.5" /> Clear
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={settings.pwaIconUrl || ""}
                        onChange={(e) => handleAssetUrlChange("pwaIcon", "pwaIconUrl", e.target.value)}
                        placeholder="https://... or leave blank"
                        className="w-full rounded-xl border border-border bg-background px-4 py-2 text-xs text-text-light focus:border-teal focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* BRANDING */}
            {activeTab === "branding" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-primary">Branding Assets</h2>
                <div className="grid gap-8 sm:grid-cols-2">
                  {BRANDING_ASSETS.map(({ field, urlKey, label, accept, boxClass, emptyTextClass, emptyLabel, supportsDefaultFallback }) => {
                    const previewUrl = previews[field]
                    const isBroken = Boolean(previewUrl && brokenPreviews[field] === previewUrl)
                    const displaySrc = previewUrl && !isBroken ? previewUrl : (supportsDefaultFallback ? DEFAULT_LOGO_URL : "")

                    return (
                      <div key={field}>
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <label className="block text-xs font-bold text-primary">{label}</label>
                          {(previewUrl || settings[urlKey]) && (
                            <button
                              type="button"
                              onClick={() => handleResetAsset(field, urlKey)}
                              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[11px] font-semibold text-text-light transition hover:bg-background hover:text-primary"
                            >
                              <RotateCcw className="size-3" />
                              {supportsDefaultFallback ? "Use Default" : "Clear"}
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col items-start gap-3">
                          <div className={`flex items-center justify-center overflow-hidden border-2 border-dashed border-border ${boxClass}`}>
                            {displaySrc ? (
                              <img
                                src={displaySrc}
                                alt={label}
                                onError={() => {
                                  if (previewUrl && !isBroken) {
                                    setBrokenPreviews((prev) => ({ ...prev, [field]: previewUrl }))
                                  }
                                }}
                                className="h-full w-full object-contain p-2"
                              />
                            ) : (
                              <span className={`text-xs ${emptyTextClass}`}>{emptyLabel}</span>
                            )}
                          </div>
                          {isBroken && (
                            <p className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">
                              Saved image URL failed to load (<code className="font-mono">{previewUrl}</code>). Upload a new file, paste a valid URL, or click {supportsDefaultFallback ? "Use Default" : "Clear"} and Save.
                            </p>
                          )}
                          <input
                            key={`${field}-${fileInputKey}`}
                            type="file"
                            accept={accept}
                            onChange={(e) => handleFileChange(e, field)}
                            className="w-full text-sm"
                          />
                          <input
                            type="text"
                            value={settings[urlKey] || ""}
                            onChange={(e) => handleAssetUrlChange(field, urlKey, e.target.value)}
                            placeholder={supportsDefaultFallback ? "Leave blank for default logo, or paste image URL" : "Paste image URL or upload file"}
                            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-text-light focus:border-teal focus:outline-none"
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* COORDINATOR SECURITY */}
            {activeTab === "coordinator_security" && (
              <div className="animate-in fade-in slide-in-from-bottom-2">
                <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-primary">Global Coordinator Access Toggles</h2>
                <p className="mb-6 text-sm text-text-light">Grant or revoke access to specific administration panels for all Coordinator accounts globally.</p>
                <div className="grid gap-6 sm:grid-cols-2">
                  
                  {/* Category 1 */}
                  <div className="rounded-xl border border-border p-4 bg-background">
                    <h3 className="mb-4 text-sm font-bold text-primary">Campaigns & Financials</h3>
                    <div className="space-y-3">
                      {[
                        { key: "coordCampaignsManagement", label: "Campaigns Management" },
                        { key: "coordDonationsLedger", label: "Donations Ledger" },
                        { key: "coordExpenseManager", label: "Expense Manager" },
                      ].map(item => (
                        <div key={item.key} className="flex items-center gap-3">
                          <input type="checkbox" id={item.key} name={item.key} checked={settings[item.key] || false} onChange={handleInputChange} className="size-4 cursor-pointer rounded text-teal focus:ring-teal" />
                          <label htmlFor={item.key} className="cursor-pointer text-sm text-text">{item.label}</label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Category 2 */}
                  <div className="rounded-xl border border-border p-4 bg-background">
                    <h3 className="mb-4 text-sm font-bold text-primary">Events & Web Content</h3>
                    <div className="space-y-3">
                      {[
                        { key: "coordAboutUs", label: "About Us Profile" },
                        { key: "coordEventsPortal", label: "Events Portal" },
                        { key: "coordTestimonials", label: "Testimonials Management" },
                        { key: "coordGallery", label: "Gallery Images" },
                        { key: "coordYoutube", label: "YouTube Videos" },
                        { key: "coordAchievements", label: "Achievements & Awards" },
                        { key: "coordPartners", label: "Partners & Sponsors" },
                        { key: "coordProjects", label: "Our Projects" },
                      ].map(item => (
                        <div key={item.key} className="flex items-center gap-3">
                          <input type="checkbox" id={item.key} name={item.key} checked={settings[item.key] || false} onChange={handleInputChange} className="size-4 cursor-pointer rounded text-teal focus:ring-teal" />
                          <label htmlFor={item.key} className="cursor-pointer text-sm text-text">{item.label}</label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Category 3 */}
                  <div className="rounded-xl border border-border p-4 bg-background">
                    <h3 className="mb-4 text-sm font-bold text-primary">Publishing & Downloads</h3>
                    <div className="space-y-3">
                      {[
                        { key: "coordNews", label: "News & Activities" },
                        { key: "coordDocuments", label: "Public Documents" },
                      ].map(item => (
                        <div key={item.key} className="flex items-center gap-3">
                          <input type="checkbox" id={item.key} name={item.key} checked={settings[item.key] || false} onChange={handleInputChange} className="size-4 cursor-pointer rounded text-teal focus:ring-teal" />
                          <label htmlFor={item.key} className="cursor-pointer text-sm text-text">{item.label}</label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Category 4 */}
                  <div className="rounded-xl border border-border p-4 bg-background">
                    <h3 className="mb-4 text-sm font-bold text-primary">Certificates & Letters</h3>
                    <div className="space-y-3">
                      {[
                        { key: "coordCertMembership", label: "Membership Certificates" },
                        { key: "coordCertAppreciation", label: "Appreciation Certificates" },
                        { key: "coordCertParticipation", label: "Participation Certificates" },
                        { key: "coordCertVisitor", label: "Visitor Certificates" },
                        { key: "coordAppointmentLetters", label: "Appointment Letters" },
                        { key: "coordLettersComposer", label: "Letters Composer" },
                      ].map(item => (
                        <div key={item.key} className="flex items-center gap-3">
                          <input type="checkbox" id={item.key} name={item.key} checked={settings[item.key] || false} onChange={handleInputChange} className="size-4 cursor-pointer rounded text-teal focus:ring-teal" />
                          <label htmlFor={item.key} className="cursor-pointer text-sm text-text">{item.label}</label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Category 5 */}
                  <div className="rounded-xl border border-border p-4 bg-background">
                    <h3 className="mb-4 text-sm font-bold text-primary">System People Administration</h3>
                    <div className="space-y-3">
                      {[
                        { key: "coordUsersAdmin", label: "Users / Members Admin" },
                        { key: "coordTeamAdmin", label: "Team Members Admin" },
                        { key: "coordReviewVolunteers", label: "Review Volunteers" },
                      ].map(item => (
                        <div key={item.key} className="flex items-center gap-3">
                          <input type="checkbox" id={item.key} name={item.key} checked={settings[item.key] || false} onChange={handleInputChange} className="size-4 cursor-pointer rounded text-teal focus:ring-teal" />
                          <label htmlFor={item.key} className="cursor-pointer text-sm text-text">{item.label}</label>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            )}

          </form>
        </div>
      </div>
    </div>
  )
}
