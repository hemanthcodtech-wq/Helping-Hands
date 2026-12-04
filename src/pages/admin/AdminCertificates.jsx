import { useState, useRef } from "react"
import { Award, FileText, Download, Edit3, Image as ImageIcon } from "lucide-react"
import FadeIn from "../../components/Common/FadeIn"
import { jsPDF } from "jspdf"
import html2canvas from "html2canvas"
import { useApp } from "../../context/AppContext"
import { getActiveLogo, handleLogoError } from "../../lib/logo"
import ReactQuill from "react-quill-new"
import "react-quill-new/dist/quill.snow.css"

const CERTIFICATE_TYPES = [
  { 
    id: "membership", 
    label: "Membership Certificate", 
    title: "Certificate of Membership",
    defaultRole: "Registered Member",
    defaultDesc: "For officially joining the Helping Hands Foundation and committing to our mission of empowering communities and changing lives."
  },
  { 
    id: "appreciation", 
    label: "Appreciation Certificate", 
    title: "Certificate of Appreciation",
    defaultRole: "Outstanding Contributor",
    defaultDesc: "In recognition of your exceptional generosity, outstanding contribution, and selfless service to the community."
  },
  { 
    id: "participation", 
    label: "Participation Certificate", 
    title: "Certificate of Participation",
    defaultRole: "Event Participant",
    defaultDesc: "For active and enthusiastic participation in our community outreach programs and demonstrating a true spirit of volunteerism."
  },
  { 
    id: "visitor", 
    label: "Visitor Certificate", 
    title: "Certificate of Visit",
    defaultRole: "Honored Guest",
    defaultDesc: "In acknowledgment of your valuable visit to the Helping Hands Foundation headquarters and your keen interest in our social initiatives."
  },
  { 
    id: "appointment", 
    label: "Appointment Letter", 
    title: "Letter of Appointment",
    defaultRole: "Executive Coordinator",
    defaultDesc: "Executive Coordinator" // Used as the Position Title in the letter
  },
]

export default function AdminCertificates() {
  const defaultLetterContent = `<p>We are pleased to offer you the position of [Position Title] at [Site Title]. Your dedication to our mission and outstanding qualifications have made you an ideal candidate for this role.</p><p><br></p><p>In this position, you will play a crucial role in advancing our initiatives to support and empower the communities we serve. Your responsibilities will include, but are not limited to, the duties discussed during your selection process.</p><p><br></p><p>We believe that your skills and passion will be a valuable addition to our team. Please review the attached terms and conditions of your appointment.</p><p><br></p><p>We look forward to welcoming you to the [Site Title] family and achieving great things together.</p>`

  const [type, setType] = useState(CERTIFICATE_TYPES[0].id)
  const [form, setForm] = useState({
    recipientName: "John Doe",
    description: CERTIFICATE_TYPES[0].defaultDesc,
    letterContent: defaultLetterContent,
    date: new Date().toISOString().split("T")[0],
    roleOrEvent: CERTIFICATE_TYPES[0].defaultRole,
  })
  const [generating, setGenerating] = useState(false)
  const certificateRef = useRef(null)
  const { globalSettings } = useApp()
  
  const s = globalSettings || {}
  const activeLogo = getActiveLogo(s.headerLogoUrl, { corsSafe: true })
  const siteTitle = s.siteTitle || "Helping Hands Foundation"

  const selectedType = CERTIFICATE_TYPES.find((t) => t.id === type)

  const handleTypeChange = (newType) => {
    setType(newType)
    const newTypeData = CERTIFICATE_TYPES.find(t => t.id === newType)
    setForm(prev => ({
      ...prev,
      description: newTypeData.defaultDesc,
      letterContent: defaultLetterContent,
      roleOrEvent: newTypeData.defaultRole
    }))
  }

  const handleGeneratePDF = async () => {
    if (!certificateRef.current) return
    setGenerating(true)

    // Save scroll position and scroll to top to prevent html2canvas cutoff bug
    const originalScrollY = window.scrollY;
    window.scrollTo(0, 0);

    try {
      const isPortrait = type === "appointment"
      const targetWidth = isPortrait ? 794 : 1123
      const targetHeight = isPortrait ? 1123 : 794

      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        width: targetWidth,
        height: targetHeight,
        windowWidth: targetWidth,
        windowHeight: targetHeight,
        onclone: (clonedDoc) => {
          const el = clonedDoc.getElementById("certificate-download-target")
          if (el) {
            let parent = el.parentElement
            while (parent && parent !== clonedDoc.body) {
              parent.style.overflow = "visible"
              parent.style.transform = "none"
              parent = parent.parentElement
            }
          }
        }
      })
      
      // Restore original scroll position immediately
      window.scrollTo(0, originalScrollY);
      const imgData = canvas.toDataURL("image/jpeg", 1.0)
      
      // A4 Landscape is ~ 297mm x 210mm
      const pdf = new jsPDF({
        orientation: isPortrait ? "portrait" : "landscape",
        unit: "mm",
        format: "a4",
      })

      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width

      pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight)
      pdf.save(`${selectedType.label.replace(/\s+/g, "_")}_${form.recipientName.replace(/\s+/g, "_")}.pdf`)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Failed to generate PDF. Check console for details.")
    } finally {
      setGenerating(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h2 className="text-[15px] font-extrabold text-primary sm:text-xl">Generate Certificates & Letters</h2>
        <p className="mt-1 text-[9px] text-muted-foreground sm:text-sm">
          Manually fill details to generate high-quality PDF certificates and appointment letters.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
        <FadeIn className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm h-fit">
          <div className="mb-5 border-b border-border pb-4">
            <h3 className="text-sm font-bold text-primary flex items-center gap-2">
              <Edit3 className="size-4 text-teal" /> Document Details
            </h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-primary">Document Type</label>
              <div className="grid grid-cols-1 gap-2">
                {CERTIFICATE_TYPES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleTypeChange(t.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold text-left transition ${
                      type === t.id
                        ? "border-teal bg-primary-soft text-teal"
                        : "border-border bg-background text-primary hover:border-teal/50"
                    }`}
                  >
                    {t.id === "appointment" ? <FileText className="size-4 shrink-0" /> : <Award className="size-4 shrink-0" />}
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-primary">Recipient Name</label>
              <input
                type="text"
                name="recipientName"
                value={form.recipientName}
                onChange={handleInputChange}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-teal focus:outline-none"
              />
            </div>

            {type !== "appointment" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-primary">Event / Role</label>
                <input
                  type="text"
                  name="roleOrEvent"
                  value={form.roleOrEvent}
                  onChange={handleInputChange}
                  placeholder="e.g. Annual Blood Donation Camp"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-teal focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-primary">
                {type === "appointment" ? "Position Title" : "Description / Reason"}
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleInputChange}
                rows={2}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-teal focus:outline-none"
              />
            </div>

            {type === "appointment" && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-primary">Letter Body Content</label>
                <div className="bg-background rounded-xl overflow-hidden border border-border focus-within:border-teal">
                  <ReactQuill 
                    theme="snow" 
                    value={form.letterContent} 
                    onChange={(val) => setForm((prev) => ({ ...prev, letterContent: val }))}
                    className="h-48 pb-10"
                  />
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Use <b>[Position Title]</b> and <b>[Site Title]</b> to dynamically insert those values.
                </p>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-primary">Date</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleInputChange}
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm focus:border-teal focus:outline-none"
              />
            </div>

            <button
              onClick={handleGeneratePDF}
              disabled={generating || !form.recipientName}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-4 py-3 text-sm font-bold text-white transition hover:bg-[#065f69] disabled:opacity-50"
            >
              {generating ? (
                "Generating PDF..."
              ) : (
                <>
                  <Download className="size-4" /> Download PDF
                </>
              )}
            </button>
          </div>
        </FadeIn>

        <FadeIn className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm overflow-x-auto flex flex-col items-center bg-gray-50/50">
          <div className="mb-4 flex w-full justify-between items-center max-w-[800px]">
             <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Live Preview</span>
          </div>

          {/* Certificate / Letter Preview Area */}
          <div className="shadow-2xl bg-white relative">
            {type !== "appointment" ? (
              // Certificate Template (Landscape)
              <div
                id="certificate-download-target"
                ref={certificateRef}
                className="relative flex flex-col items-center justify-center overflow-hidden"
                style={{ width: "1123px", height: "794px", padding: "60px", backgroundColor: "#fdfcf0", backgroundImage: "radial-gradient(#e5e7eb 1px, transparent 1px)", backgroundSize: "30px 30px", fontFamily: "'Poppins', sans-serif" }} // A4 Landscape at 96 DPI
              >
                {/* Decorative Borders */}
                <div className="absolute inset-[24px] border-[16px] border-[#0A2540] shadow-inner"></div>
                <div className="absolute inset-[44px] border-[4px] border-[#D4AF37]"></div>
                
                {/* Background Pattern/Logo Watermark */}
                <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none z-0">
                  <div className="w-[500px] h-[500px] rounded-full border-[60px] border-[#D4AF37]"></div>
                </div>

                {/* Reference Number */}
                <div className="absolute z-20" style={{ top: "60px", right: "60px", textAlign: "right" }}>
                  <p style={{ fontSize: "10px", fontWeight: "bold", color: "#6b7280", letterSpacing: "1px" }}>CERTIFICATE NO.</p>
                  <p style={{ fontSize: "14px", fontWeight: "bold", color: "#1f2937" }}>HHF-{form.date ? form.date.substring(0,4) : new Date().getFullYear()}-0001</p>
                </div>

                {/* Centered Content */}
                <div className="relative z-10 flex flex-col items-center text-center w-full max-w-[800px]">

                  {/* Header */}
                  <div className="flex items-center justify-center mb-4">
                    <img src={activeLogo} onError={(e) => handleLogoError(e, { corsSafe: true })} crossOrigin="anonymous" alt="Logo" className="h-20 object-contain" />
                  </div>

                  <h2 className="text-5xl italic mb-4" style={{ color: "#1f2937", fontFamily: "'Playfair Display', serif", fontWeight: 700 }}>{selectedType.title}</h2>
                  
                  <p className="text-lg mb-2 font-medium uppercase tracking-widest" style={{ color: "#4b5563" }}>This is proudly presented to</p>
                  
                  <div className="mb-4" style={{ textAlign: "center" }}>
                    <h3 className="text-6xl font-extrabold pb-2 px-10 inline-block" style={{ color: "#0A2540", textShadow: "1px 1px 2px rgba(0,0,0,0.1)" }}>
                      {form.recipientName || "[Recipient Name]"}
                    </h3>
                    <div style={{ display: "inline-block", width: "100%", maxWidth: "500px", height: "2px", backgroundColor: "#d1d5db" }}></div>
                  </div>

                  <p className="text-xl leading-relaxed mb-3 max-w-[700px]" style={{ color: "#374151" }}>
                    {form.description}
                  </p>

                  <p className="text-[14px] italic mb-3 max-w-[600px]" style={{ color: "#4b5563", fontFamily: "'Playfair Display', serif" }}>
                    In witness whereof, we have hereunto set our hands and the official seal of the {siteTitle} on this day.
                  </p>

                  <p className="text-xl font-bold mb-0 uppercase tracking-widest" style={{ color: "#D4AF37" }}>
                    {form.roleOrEvent}
                  </p>
                </div>

                {/* Signatures & Date - Positioned absolutely to canvas */}
                <div className="absolute z-20 left-0 right-0 flex justify-between w-full px-[80px]" style={{ bottom: "56px" }}>
                  <div style={{ width: "192px", margin: "0 auto" }}>
                    <div className="text-lg font-bold pb-1 w-full" style={{ color: "#1f2937", textAlign: "center" }}>
                      {form.date ? new Date(form.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "[Date]"}
                    </div>
                    <div style={{ display: "inline-block", width: "100%", height: "1px", backgroundColor: "#1f2937", marginBottom: "5px" }}></div>
                    <div style={{ textAlign: "center" }}>
                      <span className="text-sm uppercase tracking-wider font-bold" style={{ color: "#6b7280" }}>Date</span>
                    </div>
                  </div>

                  {/* Official Seal */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
                    <div style={{ width: "72px", height: "72px", borderRadius: "50%", border: "4px solid #D4AF37", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#fffcf2", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
                      <Award size={36} color="#D4AF37" strokeWidth={1.5} />
                    </div>
                    <span style={{ fontSize: "10px", fontWeight: "bold", color: "#D4AF37", marginTop: "8px", letterSpacing: "2px" }}>OFFICIAL SEAL</span>
                  </div>
                  
                  <div style={{ width: "192px", margin: "0 auto" }}>
                    <div style={{ height: "40px", paddingTop: "8px", paddingBottom: "4px", width: "full", textAlign: "center" }}>
                      <span className="text-4xl" style={{ color: "#1f2937", fontFamily: "'Dancing Script', cursive", fontWeight: 700 }}>{s.authorizedSignatoryName ? s.authorizedSignatoryName.charAt(0) + "..." : "H.H.F."}</span>
                    </div>
                    <div style={{ display: "inline-block", width: "100%", height: "1px", backgroundColor: "#1f2937", marginBottom: "8px" }}></div>
                    <div style={{ textAlign: "center" }}>
                      <span className="text-sm uppercase tracking-wider font-bold" style={{ color: "#6b7280" }}>{s.authorizedSignatoryTitle || "Authorized Signatory"}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // Appointment Letter Template (Portrait)
              <div
                id="certificate-download-target"
                ref={certificateRef}
                className="relative flex flex-col justify-between text-left"
                style={{ width: "794px", height: "1123px", padding: "28px 34px", backgroundColor: "#ffffff", color: "#1f2937", fontFamily: "'Poppins', sans-serif", border: "2px solid #1F6A3B" }}
              >
                <div>
                  {/* Header */}
                  <div className="flex items-center gap-4 pb-3" style={{ borderBottom: "2.5px solid #1F6A3B" }}>
                    <img src={activeLogo} onError={(e) => handleLogoError(e, { corsSafe: true })} crossOrigin="anonymous" alt="Logo" className="h-20 w-20 shrink-0 object-contain" />
                    <div className="flex-1">
                      <h1 className="text-[22px] font-extrabold uppercase tracking-wide" style={{ color: "#10325A" }}>{siteTitle}</h1>
                      <p className="text-[11px] font-semibold" style={{ color: "#1F6A3B" }}>Together We Help &nbsp;|&nbsp; Together We Heal &nbsp;|&nbsp; Together We Hope</p>
                      <p className="mt-1 text-[10px] leading-snug" style={{ color: "#4b5563" }}>
                        H.No: 4-187/4, Ambabhavani Pet, Gowli Pet, Adoni - 518301<br />
                        Adoni Mandal, Kurnool District, Andhra Pradesh<br />
                        Mobile: 7799373766 &nbsp;|&nbsp; {s.contactEmail || "helpinghandsffoundation@gmail.com"}
                      </p>
                      <p className="mt-0.5 text-[10px] font-bold" style={{ color: "#10325A" }}>NGO ID: AP/00059166</p>
                    </div>
                  </div>

                  {/* Title Banner */}
                  <div className="my-3 rounded-md py-2 text-center" style={{ backgroundColor: "#10325A" }}>
                    <h2 className="text-[16px] font-extrabold tracking-widest text-white">APPOINTMENT LETTER</h2>
                  </div>

                  {/* Ref No & Date */}
                  <div className="mb-3 flex items-center justify-between text-[11px] font-bold" style={{ color: "#10325A" }}>
                    <span>Ref. No.: HHF/VOL/{form.date ? form.date.substring(0, 4) : new Date().getFullYear()}/______</span>
                    <span>Date: {form.date ? new Date(form.date).toLocaleDateString("en-IN") : "__ / __ / 2026"}</span>
                  </div>

                  {/* To */}
                  <div className="mb-3 text-[11px] leading-snug" style={{ color: "#374151" }}>
                    <p className="font-bold" style={{ color: "#10325A" }}>To,</p>
                    <p className="font-bold text-[12px]" style={{ color: "#111827" }}>{form.recipientName || "[Volunteer Full Name]"}</p>
                  </div>

                  {/* Subject */}
                  <div className="mb-3 rounded px-3 py-1.5 text-[11px] font-bold" style={{ backgroundColor: "#E9F3EC", color: "#10325A" }}>
                    Subject: Appointment as {form.description || "Volunteer"} - Voluntary Service (Without Remuneration)
                  </div>

                  {/* Salutation & Body */}
                  <p className="mb-2 text-[11px] font-semibold" style={{ color: "#111827" }}>Dear {form.recipientName || "[Volunteer Name]"},</p>
                  <div
                    className="mb-3 text-[10.5px] leading-relaxed quill-content-preview"
                    style={{ color: "#374151" }}
                    dangerouslySetInnerHTML={{
                      __html: form.letterContent
                        .replace(/\[Position Title\]/g, `<strong>${form.description || "Volunteer"}</strong>`)
                        .replace(/\[Site Title\]/g, siteTitle)
                    }}
                  />

                  {/* Details of Appointment */}
                  <div className="mb-3 overflow-hidden rounded border" style={{ borderColor: "#d1d5db" }}>
                    <div className="px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-white" style={{ backgroundColor: "#10325A" }}>
                      DETAILS OF APPOINTMENT
                    </div>
                    <table className="w-full text-[10px]">
                      <tbody>
                        {[
                          ["Name", form.recipientName || "[Volunteer Full Name]"],
                          ["Designation", form.description || "Volunteer"],
                          ["Start Date", form.date ? new Date(form.date).toLocaleDateString("en-IN") : "[Start Date]"],
                          ["Duration", "One (1) Year"],
                          ["Areas of Service", "Social Welfare / Education / Health / Environment / Community Development"],
                          ["Nature of Association", "Voluntary service - no salary, honorarium or financial benefit"],
                        ].map(([k, v], idx) => (
                          <tr key={k} style={{ backgroundColor: idx % 2 === 0 ? "#F9FAFB" : "#F3F4F6" }}>
                            <td className="w-44 px-3 py-1 font-bold" style={{ color: "#10325A" }}>{k}</td>
                            <td className="px-3 py-1" style={{ color: "#374151" }}>{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Terms & Conditions */}
                  <div className="mb-2 overflow-hidden rounded border" style={{ borderColor: "#d1d5db" }}>
                    <div className="px-3 py-1.5 text-[11px] font-extrabold tracking-wide text-white" style={{ backgroundColor: "#10325A" }}>
                      TERMS &amp; CONDITIONS
                    </div>
                    <ol className="list-decimal space-y-0.5 px-6 py-2 text-[9.5px] leading-snug" style={{ color: "#374151" }}>
                      <li>You shall perform your volunteer duties willingly and without expectation of remuneration or financial benefit.</li>
                      <li>You are expected to follow the Foundation&apos;s rules, policies, instructions and code of conduct while participating in its activities.</li>
                      <li>You shall maintain confidentiality of non-public information, records and personal details accessed during your association.</li>
                      <li>You may be assigned to suitable programmes, projects or activities according to the Foundation&apos;s requirements and your availability.</li>
                      <li>You shall act respectfully, responsibly and in the best interests of the beneficiaries and the Foundation.</li>
                      <li>The Foundation may discontinue this voluntary association at any time, where necessary, by communicating its decision to you.</li>
                      <li>This appointment does not create an employer-employee relationship and does not guarantee future paid employment.</li>
                    </ol>
                  </div>
                </div>

                {/* Footer: Closing, Stamp & Signatory */}
                <div className="mt-2 flex items-end justify-between gap-4 pt-2">
                  <div className="max-w-[380px] text-[10px] leading-relaxed" style={{ color: "#374151" }}>
                    <p>We sincerely thank you for choosing to contribute your time and effort towards a better and more inclusive society. We wish you a meaningful and rewarding volunteering experience with {siteTitle}.</p>
                    <p className="mt-2 font-bold text-[11px]" style={{ color: "#10325A" }}>With regards,</p>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Circular ADONI Stamp */}
                    <svg width="68" height="68" viewBox="0 0 100 100" className="shrink-0">
                      <circle cx="50" cy="50" r="45" fill="none" stroke="#1F4E8C" strokeWidth="2.5" />
                      <circle cx="50" cy="50" r="36" fill="none" stroke="#1F4E8C" strokeWidth="1" />
                      <text x="50" y="30" textAnchor="middle" fill="#1F4E8C" fontSize="6.5" fontWeight="bold">HELPING HANDS</text>
                      <text x="50" y="38" textAnchor="middle" fill="#1F4E8C" fontSize="6.5" fontWeight="bold">FOUNDATION</text>
                      <text x="50" y="55" textAnchor="middle" fill="#1F4E8C" fontSize="13" fontWeight="bold">ADONI</text>
                      <text x="50" y="72" textAnchor="middle" fill="#1F4E8C" fontSize="5.5" fontWeight="bold">518301-KURNOOL</text>
                      <text x="50" y="79" textAnchor="middle" fill="#1F4E8C" fontSize="5.5" fontWeight="bold">DIST-A.P.</text>
                    </svg>

                    <div className="w-44 text-center">
                      <div className="pb-0.5 text-xl" style={{ color: "#1F4E8C", fontFamily: "'Dancing Script', cursive", fontWeight: 700 }}>
                        {s.authorizedSignatoryName || "A M Praveen Kumar"}
                      </div>
                      <div className="mb-1 h-[1px] w-full" style={{ backgroundColor: "#9ca3af" }}></div>
                      <p className="text-[11px] font-extrabold uppercase" style={{ color: "#10325A" }}>{s.authorizedSignatoryName || "A M PRAVEEN KUMAR"}</p>
                      <p className="text-[9.5px]" style={{ color: "#4b5563" }}>{s.authorizedSignatoryTitle || "Founder & President"}</p>
                      <p className="text-[9.5px]" style={{ color: "#4b5563" }}>{siteTitle}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </FadeIn>
      </div>
    </div>
  )
}
