/* =====================================================================
   EDIT THIS FILE to change the business details. Nothing else is needed.
   Leave a value as "" and the site hides that item by itself.
   ===================================================================== */
window.SITE = {
  name: "Misty Events",

  // Digits only, with country code and no plus sign. Example: "919800000000"
  // While this is empty, WhatsApp buttons let the visitor pick a contact.
  whatsapp: "",

  // Shown on the page and used by the Call button. Example: "+91 98000 00000"
  phone: "",

  email: "",
  instagram: "",            // Full link: "https://www.instagram.com/..."
  address: "Near Dsouza Wadi, Thane West, Thane, Maharashtra",
  mapSearch: "Misty Events, Dsouza Wadi, Thane West",
  hours: "",                // Example: "Every day, 9 am to 9 pm"

  // true  = shows a "design preview" note and asks Google not to list the site.
  // false = live site. Change this once the owner has approved it.
  preview: true,

  // Real reviews only. The section stays hidden while this list is empty.
  // Example: { text: "What the customer wrote", name: "Customer name" }
  reviews: [],

  // Colour sets. "balloons" are the matte colours, "chrome" is the metallic one.
  palettes: {
    rose:     { label: "Rose and marigold", wall: "#CBDDE8", ink: "#3A0F2E", accent: "#AD0F3C", onAccent: "#FFFFFF", balloons: ["#B3123F", "#F0567A", "#F79A12", "#FBCFC6"], chrome: "#E0A63A" },
    haldi:    { label: "Haldi yellow",      wall: "#FBCB4B", ink: "#4A1D05", accent: "#8C2F0B", onAccent: "#FFFFFF", balloons: ["#FF9D00", "#F2640A", "#FFF3D6", "#4E8B3A"], chrome: "#E0A63A" },
    monsoon:  { label: "Monsoon teal",      wall: "#BCD5D6", ink: "#0B2F39", accent: "#0D5563", onAccent: "#FFFFFF", balloons: ["#0F6172", "#5FB0B8", "#E4F0EF", "#F6C9B0"], chrome: "#C9D0D6" },
    jamun:    { label: "Jamun purple",      wall: "#D8C8EA", ink: "#2C0F4A", accent: "#5B2391", onAccent: "#FFFFFF", balloons: ["#5B2391", "#A67BD6", "#F1E4FA", "#F29BC1"], chrome: "#C9D0D6" },
    pista:    { label: "Pista and peach",   wall: "#D3E4C4", ink: "#1F371C", accent: "#2B6238", onAccent: "#FFFFFF", balloons: ["#93C583", "#F9B48C", "#FFF5E6", "#5C9A5E"], chrome: "#E0A63A" },
    midnight: { label: "Black and gold",    wall: "#3A3047", ink: "#FBEFD5", accent: "#E8B84E", onAccent: "#271C33", balloons: ["#15121B", "#2C2438", "#F5E8CE", "#15121B"], chrome: "#E8AE3C" }
  },

  // The occasions gallery. To use a real photo, put it in /images and change "image".
  occasions: [
    { name: "Birthday",      image: "images/birthday.webp",    shape: "arch",    palette: "rose",     fullness: 85, sign: "Aarav turns one", text: "First birthdays, eighteenths, sixtieths. Put the name on the board and pick colours they love." },
    { name: "Baby shower",   image: "images/baby-shower.webp", shape: "half",    palette: "pista",    fullness: 80, sign: "Oh baby",         text: "A soft half arch beside the chair, so there is room for family in every photo." },
    { name: "Haldi",         image: "images/haldi.webp",       shape: "arch",    palette: "haldi",    fullness: 100, sign: "Haldi",          text: "Marigold shades from floor to floor, bright enough to hold up against the turmeric." },
    { name: "Naming day",    image: "images/naming-day.webp",  shape: "ring",    palette: "jamun",    fullness: 80, sign: "Hello Myra",      text: "A ring around the new name. It fits a living room wall and frames the cradle." },
    { name: "Anniversary",   image: "images/anniversary.webp", shape: "ring",    palette: "midnight", fullness: 90, sign: "25 years",        text: "Black, ivory and chrome gold for a dinner at home or a hall full of relatives." },
    { name: "Shop opening",  image: "images/shop-opening.webp", shape: "columns", palette: "monsoon", fullness: 90, sign: "Now open",        text: "Two columns at the entrance in your brand colours, with the doorway left clear." }
  ]
};
