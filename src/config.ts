export interface OpeningHours {
  label: string;
  days: number[];
  open: string;
  close: string;
}

export const config = {
  brand: "Papatya Çiçekçilik",

  whatsappNumber: "905XXXXXXXXX",

  phoneDisplay: "+90 5XX XXX XX XX",

  address: "Örnek Mah. Çiçek Sok. No:12, Şehir Merkezi",

  instagram: "papatyacicekcilik",

  mapEmbedUrl: "",

  sameDayCutoff: "16.00",

  timeZone: "Europe/Istanbul",

  hours: [
    { label: "Pazartesi – Cumartesi", days: [1, 2, 3, 4, 5, 6], open: "08:00", close: "20:00" },
    { label: "Pazar", days: [0], open: "10:00", close: "18:00" },
  ] as OpeningHours[],
};

export const phoneHref = `tel:+${config.whatsappNumber}`;
export const instagramUrl = `https://instagram.com/${config.instagram}`;
export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.address)}`;
