import jsPDF from "jspdf";

export const exportTripToPdf = (trip) => {
  if (!trip) return;

  const doc = new jsPDF();
  const destination = trip?.userSelection?.location || trip?.destination || "Morocco";
  const selection = trip?.userSelection || {};
  const hotels = trip?.tripData?.hotel_options || [];
  const itinerary = trip?.tripData?.itinerary || [];

  let y = 12;
  doc.setFontSize(18);
  doc.text(`Morocco AI Trip: ${destination}`, 12, y);
  y += 8;

  doc.setFontSize(11);
  doc.text(`Days: ${selection.noOfDays || "-"}`, 12, y);
  y += 6;
  doc.text(`Budget: ${selection.budget || "-"}`, 12, y);
  y += 6;
  doc.text(`Travelers: ${selection.traveler || "-"}`, 12, y);
  y += 10;

  doc.setFontSize(14);
  doc.text("Hotels and Riads", 12, y);
  y += 8;
  doc.setFontSize(10);
  hotels.slice(0, 5).forEach((hotel) => {
    if (y > 270) {
      doc.addPage();
      y = 12;
    }
    doc.text(`- ${hotel?.name || "Hotel"} | ${hotel?.price || "N/A"} | ${hotel?.address || ""}`, 12, y);
    y += 6;
  });

  y += 6;
  doc.setFontSize(14);
  doc.text("Day-by-day itinerary", 12, y);
  y += 8;
  doc.setFontSize(10);
  itinerary.forEach((day) => {
    if (y > 270) {
      doc.addPage();
      y = 12;
    }
    doc.text(`${day?.day || "Day"}`, 12, y);
    y += 6;
    (day?.plan || []).forEach((item) => {
      if (y > 270) {
        doc.addPage();
        y = 12;
      }
      doc.text(`  • ${item?.time || ""} - ${item?.place || ""}`, 12, y);
      y += 5;
    });
    y += 3;
  });

  doc.save(`morocco-trip-${destination.toLowerCase().replace(/\s+/g, "-")}.pdf`);
};
