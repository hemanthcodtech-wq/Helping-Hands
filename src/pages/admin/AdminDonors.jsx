import { useState, useEffect } from "react"
import { Download, Search, X, FileText } from "lucide-react"
import { jsPDF } from "jspdf"
import FadeIn from "../../components/Common/FadeIn"
import API_BASE from "../../lib/api"
import { DEFAULT_LOGO_URL } from "../../lib/logo"

export default function AdminDonors() {
  const [donors, setDonors] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")
  const [selectedDonor, setSelectedDonor] = useState(null)

  useEffect(() => {
    const fetchDonors = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/donations/all`)
        const data = await response.json()
        if (data.success) {
          setDonors(data.donations)
        }
      } catch (error) {
        console.error("Failed to fetch donations", error)
      } finally {
        setLoading(false)
      }
    }
    fetchDonors()
  }, [])

  const filtered = donors.filter((d) => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.email.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === "all" || d.status === filter
    return matchSearch && matchFilter
  })

  const handleDownloadReceipt = async (e, donor) => {
    e?.stopPropagation()
    const safeTxn = String(donor.txn_id || donor.id).replace(/[^a-zA-Z0-9_-]/g, "_")
    const filename = `Donation_Receipt_${safeTxn}.pdf`

    try {
      const res = await fetch(`${API_BASE}/api/donations/${donor.id}/receipt`)
      if (res.ok) {
        const blob = await res.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
        return
      }
    } catch {
      // Fall back to client-side PDF if backend endpoint is unavailable
    }

    const pdf = new jsPDF({ unit: "pt", format: "a4" })
    const pageW = pdf.internal.pageSize.getWidth()
    const pageH = pdf.internal.pageSize.getHeight()
    const outerX = 24
    const outerY = 22
    const outerW = pageW - 48
    const outerH = pageH - 44

    pdf.setDrawColor(197, 155, 39)
    pdf.setLineWidth(1.5)
    pdf.roundedRect(outerX, outerY, outerW, outerH, 10, 10, "S")

    pdf.setFillColor(31, 106, 59)
    pdf.roundedRect(outerX + 1, outerY + 1, outerW - 2, 18, 9, 9, "F")
    pdf.rect(outerX + 1, outerY + 10, outerW - 2, 9, "F")

    // Load logo on left
    try {
      const img = await new Promise((resolve, reject) => {
        const image = new Image()
        image.crossOrigin = "anonymous"
        image.onload = () => resolve(image)
        image.onerror = reject
        image.src = `${DEFAULT_LOGO_URL}?notaint=1`
      })
      const canvas = document.createElement("canvas")
      canvas.width = img.naturalWidth || 256
      canvas.height = img.naturalHeight || 256
      canvas.getContext("2d").drawImage(img, 0, 0)
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", outerX + 18, outerY + 29, 82, 82)
    } catch {
      // ignore if logo fails to load offline
    }

    const headerCenterX = outerX + 106 + (outerW - 124) / 2
    pdf.setTextColor(16, 50, 90)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(18)
    pdf.text("HELPING HANDS FOUNDATION", headerCenterX, outerY + 42, { align: "center" })

    pdf.setTextColor(31, 106, 59)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(8.8)
    pdf.text("Together We Help  |  Together We Heal  |  Together We Hope", headerCenterX, outerY + 56, { align: "center" })

    pdf.setDrawColor(209, 213, 219)
    pdf.setLineWidth(0.5)
    pdf.line(outerX + 114, outerY + 62, outerX + outerW - 22, outerY + 62)

    pdf.setTextColor(75, 85, 99)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(8.5)
    pdf.text("H.No: 4-187/4, Ambabhavani Pet, Gowli Pet, Adoni - 518301", headerCenterX, outerY + 73, { align: "center" })
    pdf.text("Adoni Mandal, Kurnool District, Andhra Pradesh", headerCenterX, outerY + 84, { align: "center" })
    pdf.text("Mobile: 7799373766  |  Email: helpinghandsffoundation@gmail.com", headerCenterX, outerY + 95, { align: "center" })

    pdf.setFillColor(232, 239, 247)
    pdf.roundedRect(outerX + 114, outerY + 100, outerW - 136, 22, 4, 4, "F")
    pdf.setTextColor(16, 50, 90)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(8)
    pdf.text("NGO ID: AP/00059166   |   PAN: AADTH6132R", headerCenterX, outerY + 109, { align: "center" })
    pdf.text("12A URN: AADTH6132RE2026101   |   80G URN: AADTH6132RF2026102", headerCenterX, outerY + 119, { align: "center" })

    pdf.setDrawColor(197, 155, 39)
    pdf.setLineWidth(1)
    pdf.line(outerX + 14, outerY + 126, outerX + outerW - 14, outerY + 126)

    pdf.setFillColor(16, 50, 90)
    pdf.roundedRect((pageW - 320) / 2, outerY + 134, 320, 26, 13, 13, "F")
    pdf.setTextColor(255, 255, 255)
    pdf.setFontSize(13)
    pdf.text("DONATION RECEIPT", pageW / 2, outerY + 151, { align: "center" })

    pdf.setTextColor(31, 106, 59)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(8.5)
    pdf.text("Acknowledgement of a voluntary charitable contribution", pageW / 2, outerY + 171, { align: "center" })

    const receiptDate = new Date(donor.date || donor.created_at || Date.now()).toLocaleDateString("en-IN")
    const amountNum = parseInt(donor.amount || 0, 10)
    const toIndianWords = (num) => {
      const n = Math.floor(Number(num) || 0)
      if (n === 0) return "Zero"
      const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"]
      const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"]
      const two = (v) => (v < 20 ? ones[v] : tens[Math.floor(v / 10)] + (v % 10 ? " " + ones[v % 10] : ""))
      const three = (v) => (v === 0 ? "" : v < 100 ? two(v) : ones[Math.floor(v / 100)] + " Hundred" + (v % 100 ? " " + two(v % 100) : ""))
      const parts = []
      const cr = Math.floor(n / 10000000)
      const lk = Math.floor((n % 10000000) / 100000)
      const th = Math.floor((n % 100000) / 1000)
      const rest = n % 1000
      if (cr) parts.push(`${three(cr)} Crore`)
      if (lk) parts.push(`${two(lk)} Lakh`)
      if (th) parts.push(`${two(th)} Thousand`)
      if (rest) parts.push(three(rest))
      return parts.join(" ").trim()
    }

    // Receipt No. & Date row
    const metaY = outerY + 184
    pdf.setTextColor(16, 50, 90)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(9.5)
    pdf.text("Receipt No.", outerX + 22, metaY + 14)
    pdf.setFillColor(232, 239, 247)
    pdf.rect(outerX + 95, metaY, 160, 20, "F")
    pdf.setTextColor(31, 41, 55)
    pdf.text(String(donor.txn_id || donor.id || "—"), outerX + 102, metaY + 14, { maxWidth: 146 })

    pdf.setTextColor(16, 50, 90)
    pdf.text("Date", outerX + 275, metaY + 14)
    pdf.setFillColor(244, 245, 247)
    pdf.rect(outerX + 310, metaY, outerW - 332, 20, "F")
    pdf.setTextColor(31, 41, 55)
    pdf.setFont("helvetica", "normal")
    pdf.text(receiptDate, outerX + 318, metaY + 14)

    // DONOR & DONATION DETAILS banner
    const bannerY = metaY + 32
    pdf.setFillColor(233, 243, 236)
    pdf.roundedRect(outerX + 22, bannerY, outerW - 44, 22, 3, 3, "F")
    pdf.setTextColor(31, 106, 59)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(9.5)
    pdf.text("DONOR & DONATION DETAILS", outerX + 32, bannerY + 14)

    const rows = [
      ["Received From", donor.name || "—"],
      ["Mobile Number", donor.phone || "—"],
      ["Address", donor.address || "—"],
      ["PAN (optional)", donor.pan_number || "—"],
      ["Amount Received (INR)", `Rs. ${amountNum.toLocaleString("en-IN")}/-`],
      ["Amount in Words", `${toIndianWords(amountNum)} Rupees Only`],
      ["Purpose of Donation", donor.campaign_name || donor.campaign || donor.designation || "General Donation"],
      ["Payment Mode", donor.payment_method || "Online"],
      ["Transaction / Cheque No.", donor.txn_id || "—"],
    ]

    let y = bannerY + 34
    rows.forEach(([label, val]) => {
      pdf.setTextColor(16, 50, 90)
      pdf.setFont("helvetica", "bold")
      pdf.setFontSize(9.5)
      pdf.text(label, outerX + 22, y + 15)

      pdf.setFillColor(244, 245, 247)
      pdf.rect(outerX + 185, y, outerW - 207, 22, "F")
      pdf.setTextColor(31, 41, 55)
      pdf.setFont("helvetica", "normal")
      pdf.text(String(val), outerX + 195, y + 15, { maxWidth: outerW - 225 })
      y += 30
    })

    // Declaration box (anchored cleanly above the signatory/stamp block)
    const declY = outerY + outerH - 172
    pdf.setFillColor(247, 248, 250)
    pdf.setDrawColor(209, 213, 219)
    pdf.setLineWidth(0.8)
    pdf.roundedRect(outerX + 22, declY, outerW - 44, 48, 5, 5, "FD")

    pdf.setTextColor(31, 106, 59)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(9.5)
    pdf.text("DECLARATION", pageW / 2, declY + 15, { align: "center" })

    pdf.setTextColor(75, 85, 99)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(8.2)
    pdf.text(
      "Received with thanks as a voluntary contribution towards the charitable\nand community welfare activities of Helping Hands Foundation.",
      pageW / 2,
      declY + 28,
      { align: "center" }
    )

    // Thank you & Signatory + Stamp (anchored near bottom above footer)
    const sigY = outerY + outerH - 110
    pdf.setTextColor(31, 106, 59)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(10)
    pdf.text("Thank you for your generous support!", outerX + 22, sigY + 22)

    pdf.setTextColor(75, 85, 99)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(8.2)
    pdf.text("Together, we can make a difference.", outerX + 22, sigY + 36)

    // Circular ADONI stamp (text fitted inside inner circle)
    const stampX = outerX + outerW - 180
    const stampY = sigY + 26
    pdf.setDrawColor(31, 78, 140)
    pdf.setLineWidth(1.4)
    pdf.circle(stampX, stampY, 27, "S")
    pdf.setLineWidth(0.6)
    pdf.circle(stampX, stampY, 22, "S")
    pdf.setTextColor(31, 78, 140)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(4.2)
    pdf.text("HELPING HANDS\nFOUNDATION", stampX, stampY - 12, { align: "center", maxWidth: 34 })
    pdf.setFontSize(8)
    pdf.text("ADONI", stampX, stampY + 3, { align: "center" })
    pdf.setFontSize(3.8)
    pdf.text("518301-KURNOOL\nDIST-A.P.", stampX, stampY + 11, { align: "center", maxWidth: 34 })

    // Signatory
    const signCenterX = outerX + outerW - 78
    let signDrawn = false
    try {
      const signImg = await new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = reject
        image.src = "/images/sign.png"
      })
      const signCanvas = document.createElement("canvas")
      signCanvas.width = signImg.naturalWidth || 300
      signCanvas.height = signImg.naturalHeight || 100
      signCanvas.getContext("2d").drawImage(signImg, 0, 0)
      pdf.addImage(signCanvas.toDataURL("image/png"), "PNG", signCenterX - 42, sigY - 8, 84, 24)
      signDrawn = true
    } catch {
      // fallback to text if sign.png fails to load
    }
    if (!signDrawn) {
      pdf.setTextColor(31, 78, 140)
      pdf.setFont("helvetica", "italic")
      pdf.setFontSize(11)
      pdf.text("A M Praveen Kumar", signCenterX, sigY + 14, { align: "center" })
    }
    pdf.setDrawColor(31, 78, 140)
    pdf.setLineWidth(0.6)
    pdf.line(signCenterX - 50, sigY + 18, signCenterX + 50, sigY + 18)

    pdf.setTextColor(16, 50, 90)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(9)
    pdf.text("A M PRAVEEN KUMAR", signCenterX, sigY + 30, { align: "center" })
    pdf.setTextColor(75, 85, 99)
    pdf.setFont("helvetica", "normal")
    pdf.setFontSize(7.5)
    pdf.text("Founder & President", signCenterX, sigY + 41, { align: "center" })
    pdf.text("Authorised Signatory", signCenterX, sigY + 51, { align: "center" })

    // Bottom navy footer bar inset cleanly inside gold border
    pdf.setFillColor(16, 50, 90)
    pdf.roundedRect(outerX + 10, outerY + outerH - 30, outerW - 20, 22, 6, 6, "F")
    pdf.setTextColor(255, 255, 255)
    pdf.setFont("helvetica", "bold")
    pdf.setFontSize(8.5)
    pdf.text("HELPING HANDS FOUNDATION  |  www.helpinghandsfoundation1.org", pageW / 2, outerY + outerH - 16, { align: "center" })

    pdf.save(filename)
  }

  // Ensure amount is parsed as integer for the sum
  const totalRaised = donors.filter((d) => d.status === "success").reduce((s, d) => s + parseInt(d.amount || 0, 10), 0)
  const successCount = donors.filter((d) => d.status === "success").length

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[15px] font-extrabold text-primary sm:text-xl">Donors</h2>
          <p className="mt-0.5 text-[9px] text-muted-foreground sm:text-sm">{loading ? "Loading..." : `${donors.length} total donations`}</p>
        </div>
        <button className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-[9px] font-semibold text-primary transition hover:bg-muted sm:rounded-2xl sm:text-xs">
          <Download className="size-3.5" /> Export CSV
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[
          { label: "Total Raised", value: `₹${totalRaised.toLocaleString()}`, color: "text-teal" },
          { label: "Successful", value: successCount, color: "text-teal" },
          { label: "Failed", value: donors.length - successCount, color: "text-red-500" },
        ].map((s) => (
          <FadeIn key={s.label} className="rounded-xl border border-border bg-card p-3 sm:rounded-2xl sm:p-4">
            <p className={`font-heading text-[18px] font-extrabold sm:text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-[8px] text-muted-foreground sm:text-xs">{s.label}</p>
          </FadeIn>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search donors..."
            className="w-full rounded-xl border border-border bg-card py-2 pl-8 pr-3 text-[10px] text-primary placeholder:text-muted-foreground focus:border-teal focus:outline-none sm:rounded-2xl sm:text-sm"
          />
        </div>
        {["all", "success", "failed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl border px-3 py-2 text-[9px] font-semibold capitalize transition sm:rounded-2xl sm:text-xs ${
              filter === f ? "border-teal bg-primary-soft text-teal" : "border-border bg-card text-primary hover:bg-muted"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <FadeIn className="overflow-hidden rounded-2xl border border-border bg-card sm:rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {["Donor", "Campaign", "Amount", "Txn ID", "Date", "Status", "Receipt"].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-[8px] font-bold uppercase tracking-wider text-muted-foreground sm:px-5 sm:py-3 sm:text-xs">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-muted-foreground">Loading donors...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-muted-foreground">No donors found.</td></tr>
              ) : filtered.map((d, i) => (
                <tr 
                  key={d.id} 
                  onClick={() => setSelectedDonor(d)}
                  className={`border-b border-border last:border-0 cursor-pointer hover:bg-muted/50 transition ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                >
                  <td className="px-3 py-2.5 sm:px-5 sm:py-3">
                    <div className="flex items-center gap-2">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-[8px] font-bold text-teal sm:size-8 sm:text-xs">
                        {d.name.charAt(0)}
                      </span>
                      <div>
                        <p className="text-[9px] font-semibold text-primary sm:text-sm">{d.name}</p>
                        <p className="text-[7px] text-muted-foreground sm:text-xs">{d.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[9px] text-muted-foreground sm:px-5 sm:py-3 sm:text-sm">{d.campaign_name || d.campaign || d.designation || "General"}</td>
                  <td className="px-3 py-2.5 sm:px-5 sm:py-3">
                    <span className="font-heading text-[10px] font-extrabold text-primary sm:text-sm">₹{parseInt(d.amount || 0, 10).toLocaleString()}</span>
                  </td>
                  <td className="px-3 py-2.5 text-[8px] font-mono text-muted-foreground sm:px-5 sm:py-3 sm:text-xs">{d.txn_id}</td>
                  <td className="px-3 py-2.5 text-[9px] text-muted-foreground sm:px-5 sm:py-3 sm:text-sm">{new Date(d.date).toLocaleDateString()}</td>
                  <td className="px-3 py-2.5 sm:px-5 sm:py-3">
                    <span className={`rounded-full px-2 py-0.5 text-[7px] font-bold sm:text-[10px] ${
                      d.status === "success" ? "bg-teal/10 text-teal" : "bg-red-50 text-red-500"
                    }`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 sm:px-5 sm:py-3">
                    <button
                      type="button"
                      onClick={(e) => handleDownloadReceipt(e, d)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-[8px] font-semibold text-primary transition hover:border-teal hover:text-teal sm:text-xs"
                    >
                      <FileText className="size-3" /> Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FadeIn>
      {selectedDonor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setSelectedDonor(null)}>
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-card p-6 shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedDonor(null)} className="absolute right-4 top-4 grid size-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-primary hover:text-white transition">
              <X className="size-4" />
            </button>
            <div className="mb-6 flex items-center justify-between gap-3 pr-10">
              <h3 className="font-heading text-xl font-extrabold text-primary">Donor Details</h3>
              <button
                type="button"
                onClick={(e) => handleDownloadReceipt(e, selectedDonor)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#065f69]"
              >
                <Download className="size-3.5" /> Download Receipt
              </button>
            </div>
            
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-4">
                {selectedDonor.campaign_id ? (
                  <div>
                    <p className="text-[10px] font-bold uppercase text-muted-foreground">Donor Info</p>
                    <p className="mt-1 text-sm font-semibold text-primary">{selectedDonor.name}</p>
                    <p className="text-sm font-semibold text-primary">{selectedDonor.email}</p>
                    <p className="text-sm font-semibold text-primary">{selectedDonor.phone}</p>
                    {selectedDonor.aadhaar && <p className="text-xs text-muted-foreground mt-1">Aadhaar: {selectedDonor.aadhaar}</p>}
                    <div className="mt-4 rounded-xl bg-teal/10 p-3 border border-teal/20">
                      <p className="text-[10px] font-bold uppercase text-teal">Campaign Donation</p>
                      <p className="mt-1 text-sm font-bold text-primary">{selectedDonor.campaign_name}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-muted-foreground">Personal Info</p>
                      <p className="mt-1 text-sm font-semibold text-primary">{selectedDonor.name} {selectedDonor.gender && `(${selectedDonor.gender})`}</p>
                      <p className="text-xs text-muted-foreground">S/o, D/o, W/o: {selectedDonor.parent_name || 'N/A'}</p>
                      <p className="text-xs text-muted-foreground">DOB: {selectedDonor.dob ? new Date(selectedDonor.dob).toLocaleDateString() : 'N/A'} | Blood: {selectedDonor.blood_group || 'N/A'}</p>
                      <p className="text-xs text-muted-foreground">Profession: {selectedDonor.profession || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-muted-foreground">Contact</p>
                      <p className="mt-1 text-sm font-semibold text-primary">{selectedDonor.email}</p>
                      <p className="text-sm font-semibold text-primary">{selectedDonor.phone}</p>
                      <p className="text-xs text-muted-foreground">Aadhaar: {selectedDonor.aadhaar}</p>
                    </div>
                  </>
                )}
              </div>
              
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Donation Info</p>
                  <p className="mt-1 text-lg font-extrabold text-teal">₹{parseInt(selectedDonor.amount || 0, 10).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Txn ID: {selectedDonor.txn_id}</p>
                  <p className="text-xs text-muted-foreground">Method: {selectedDonor.payment_method} | Recurring: {selectedDonor.recurring ? "Yes" : "No"}</p>
                  <p className="text-xs text-muted-foreground">Designation: {selectedDonor.designation}</p>
                  <p className="text-xs text-muted-foreground">Date: {new Date(selectedDonor.date || selectedDonor.created_at).toLocaleDateString()}</p>
                  <p className="mt-1">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        selectedDonor.status === "success" ? "bg-teal/10 text-teal" : "bg-red-50 text-red-500"
                      }`}>
                      Status: {selectedDonor.status || 'success'}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Address</p>
                  <p className="mt-1 text-xs text-primary">{selectedDonor.address}</p>
                  <p className="text-xs text-muted-foreground">{selectedDonor.district}, {selectedDonor.state} - {selectedDonor.pincode}</p>
                  <p className="text-xs text-muted-foreground">Working Area: {selectedDonor.working_area || 'N/A'}</p>
                </div>
              </div>
            </div>

            {!selectedDonor.campaign_id && (
              <div className="mt-6 border-t border-border pt-6">
                <p className="text-[10px] font-bold uppercase text-muted-foreground mb-3">Documents</p>
                <div className="flex flex-wrap gap-4">
                  {selectedDonor.profile_pic_url && (
                    <a href={selectedDonor.profile_pic_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-teal hover:underline">
                      View Profile Photo
                    </a>
                  )}
                  {selectedDonor.aadhaar_front_url && (
                    <a href={selectedDonor.aadhaar_front_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-teal hover:underline">
                      View Aadhaar Front
                    </a>
                  )}
                  {selectedDonor.aadhaar_back_url && (
                    <a href={selectedDonor.aadhaar_back_url} target="_blank" rel="noreferrer" className="text-xs font-bold text-teal hover:underline">
                      View Aadhaar Back
                    </a>
                  )}
                  {!selectedDonor.profile_pic_url && !selectedDonor.aadhaar_front_url && !selectedDonor.aadhaar_back_url && (
                    <p className="text-xs text-muted-foreground">No documents uploaded.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
