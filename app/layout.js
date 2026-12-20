/* =====================================================================
   ROOT LAYOUT — D SQUARE DESIGNER (Rampura, Haripura, Surat, Gujarat)
   Rent & Sale · Designer Suits · Sherwani · Indo-Western · Jodhpuri · Kids
   ===================================================================== */

export const metadata = {
  title: "D SQUARE DESIGNER | AI Review Generator",
  description:
    "Share your experience with D SQUARE DESIGNER at Shop 1, near India Petrol Pump, Pumping Station, Rampura, Haripura, Surat, Gujarat 395003 — Designer Suits, Sherwanis, Indo-Western, Jodhpuri, Kurtas, Pathanis and Children Wear on rent and for sale.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}
