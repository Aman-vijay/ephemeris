export const site = {
  name: "Ephemeris",
  url: "https://ephemeris.example",
  description:
    "Birth chart readings and daily transit guidance where every sentence traces back to a real planetary position. Reflection, not fortune-telling.",
  nav: [
    { label: "How it works", href: "#how" },
    { label: "Features", href: "#features" },
    { label: "Your big three", href: "#big-three" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
} as const;

export const signs = [
  { name: "Aries", glyph: "♈︎", element: "Fire" },
  { name: "Taurus", glyph: "♉︎", element: "Earth" },
  { name: "Gemini", glyph: "♊︎", element: "Air" },
  { name: "Cancer", glyph: "♋︎", element: "Water" },
  { name: "Leo", glyph: "♌︎", element: "Fire" },
  { name: "Virgo", glyph: "♍︎", element: "Earth" },
  { name: "Libra", glyph: "♎︎", element: "Air" },
  { name: "Scorpio", glyph: "♏︎", element: "Water" },
  { name: "Sagittarius", glyph: "♐︎", element: "Fire" },
  { name: "Capricorn", glyph: "♑︎", element: "Earth" },
  { name: "Aquarius", glyph: "♒︎", element: "Air" },
  { name: "Pisces", glyph: "♓︎", element: "Water" },
] as const;
