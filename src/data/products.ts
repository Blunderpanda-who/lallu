import classic from "@/assets/watch-classic.jpg";
import sport from "@/assets/watch-sport.jpg";
import smart from "@/assets/watch-smart.jpg";
import limited from "@/assets/watch-limited.jpg";
import women from "@/assets/watch-women.jpg";
import diver from "@/assets/watch-diver.jpg";
import hero from "@/assets/hero-watch.jpg";

export type Category =
  | "Luxury"
  | "Sports"
  | "Smart"
  | "Classic"
  | "Limited";

export interface Product {
  id: string;
  uuid?: string;
  name: string;
  collection: string;
  category: Category;
  gender: "Men" | "Women" | "Unisex";
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  gallery: string[];
  badge?: string;
  bestSeller?: boolean;
  newArrival?: boolean;
  isActive?: boolean;
  description: string;
  movement: string;
  caseSize: string[];
  material: string;
  waterResistance: string;
  specs: { label: string; value: string }[];
}

export const products: Product[] = [
  {
    id: "celestia-tourbillon",
    name: "Celestia Tourbillon",
    collection: "Luxury Series",
    category: "Luxury",
    gender: "Men",
    price: 48500,
    rating: 5,
    reviews: 214,
    image: hero,
    gallery: [hero, limited, classic],
    badge: "Flagship",
    bestSeller: true,
    description:
      "The pinnacle of our atelier. A flying tourbillon suspended within an 18k gold case, hand-finished over 320 hours by a single master horologist.",
    movement: "Manual Flying Tourbillon",
    caseSize: ["39mm", "41mm"],
    material: "18k Yellow Gold",
    waterResistance: "50m",
    specs: [
      { label: "Movement", value: "Caliber V-901 Tourbillon" },
      { label: "Power Reserve", value: "100 hours" },
      { label: "Crystal", value: "Anti-reflective Sapphire" },
      { label: "Strap", value: "Hand-stitched Alligator" },
    ],
  },
  {
    id: "obsidian-noir",
    name: "Obsidian Noir",
    collection: "Classic",
    category: "Classic",
    gender: "Men",
    price: 6200,
    oldPrice: 7400,
    rating: 5,
    reviews: 538,
    image: classic,
    gallery: [classic, hero, lifestyleSafe()],
    bestSeller: true,
    description:
      "Understated authority. A pure black lacquer dial framed in steel, with floating gold indices that catch the light like a whisper.",
    movement: "Automatic",
    caseSize: ["38mm", "40mm", "42mm"],
    material: "Brushed Stainless Steel",
    waterResistance: "100m",
    specs: [
      { label: "Movement", value: "Caliber V-220 Automatic" },
      { label: "Power Reserve", value: "72 hours" },
      { label: "Crystal", value: "Sapphire" },
      { label: "Strap", value: "Italian Calf Leather" },
    ],
  },
  {
    id: "carbon-apex",
    name: "Carbon Apex Chrono",
    collection: "Sports",
    category: "Sports",
    gender: "Men",
    price: 4900,
    rating: 4.5,
    reviews: 392,
    image: sport,
    gallery: [sport, diver, hero],
    badge: "Toughened",
    newArrival: true,
    description:
      "Forged carbon meets aerospace engineering. Shock-resistant to extremes, built for those who treat the impossible as a starting point.",
    movement: "Quartz Chronograph",
    caseSize: ["44mm", "46mm"],
    material: "Forged Carbon Composite",
    waterResistance: "200m",
    specs: [
      { label: "Movement", value: "Caliber V-Q9 Chronograph" },
      { label: "Shock", value: "ISO-1413 Certified" },
      { label: "Crystal", value: "Sapphire" },
      { label: "Strap", value: "Carbon-link Bracelet" },
    ],
  },
  {
    id: "aurora-pearl",
    name: "Aurora Pearl",
    collection: "Women's Luxury",
    category: "Luxury",
    gender: "Women",
    price: 8900,
    rating: 5,
    reviews: 176,
    image: women,
    gallery: [women, classic, hero],
    badge: "Diamond Set",
    bestSeller: true,
    description:
      "A natural mother-of-pearl dial shifts color with the light, encircled by ten flawless diamonds set into a slim rose-gold case.",
    movement: "Automatic",
    caseSize: ["32mm", "34mm"],
    material: "18k Rose Gold",
    waterResistance: "50m",
    specs: [
      { label: "Movement", value: "Caliber V-180 Automatic" },
      { label: "Diamonds", value: "10 VVS Brilliants" },
      { label: "Dial", value: "Natural Mother-of-Pearl" },
      { label: "Strap", value: "Satin Leather" },
    ],
  },
  {
    id: "nebula-smart",
    name: "Nebula Smart Titanium",
    collection: "Smart Watches",
    category: "Smart",
    gender: "Unisex",
    price: 2200,
    rating: 4.5,
    reviews: 1041,
    image: smart,
    gallery: [smart, sport, hero],
    badge: "Connected",
    newArrival: true,
    description:
      "Swiss soul, digital intelligence. A grade-5 titanium smartwatch with an always-on sapphire AMOLED display and 14-day endurance.",
    movement: "Smart (Hybrid)",
    caseSize: ["43mm", "46mm"],
    material: "Grade-5 Titanium",
    waterResistance: "100m",
    specs: [
      { label: "Display", value: "Sapphire AMOLED" },
      { label: "Battery", value: "Up to 14 days" },
      { label: "Health", value: "ECG, SpO2, GPS" },
      { label: "Strap", value: "Titanium Link" },
    ],
  },
  {
    id: "abyss-diver",
    name: "Abyss Diver 200",
    collection: "Sports",
    category: "Sports",
    gender: "Men",
    price: 5600,
    rating: 5,
    reviews: 287,
    image: diver,
    gallery: [diver, sport, hero],
    bestSeller: true,
    description:
      "An ocean-blue sunburst dial built for the deep. Unidirectional ceramic bezel, luminescent indices, and engineering certified to 200 meters.",
    movement: "Automatic",
    caseSize: ["40mm", "42mm"],
    material: "Stainless Steel",
    waterResistance: "200m",
    specs: [
      { label: "Movement", value: "Caliber V-240 Automatic" },
      { label: "Bezel", value: "Unidirectional Ceramic" },
      { label: "Lume", value: "Super-LumiNova" },
      { label: "Strap", value: "Steel Bracelet" },
    ],
  },
  {
    id: "eclipse-skeleton",
    name: "Eclipse Skeleton",
    collection: "Limited Edition",
    category: "Limited",
    gender: "Men",
    price: 32000,
    rating: 5,
    reviews: 64,
    image: limited,
    gallery: [limited, hero, classic],
    badge: "Only 100 Pieces",
    newArrival: true,
    description:
      "A fully skeletonized movement open to the eye, framed in rose gold. Limited to one hundred numbered pieces worldwide.",
    movement: "Manual Skeleton",
    caseSize: ["41mm"],
    material: "18k Rose Gold",
    waterResistance: "30m",
    specs: [
      { label: "Movement", value: "Caliber V-700 Skeleton" },
      { label: "Edition", value: "100 Numbered Pieces" },
      { label: "Power Reserve", value: "90 hours" },
      { label: "Strap", value: "Alligator with Gold Buckle" },
    ],
  },
  {
    id: "heritage-rose",
    name: "Heritage Rosé",
    collection: "Classic",
    category: "Classic",
    gender: "Women",
    price: 4100,
    oldPrice: 4800,
    rating: 4.5,
    reviews: 309,
    image: women,
    gallery: [women, classic, limited],
    description:
      "A timeless silhouette for the modern woman. Slim, refined, and quietly confident in brushed rose gold.",
    movement: "Quartz",
    caseSize: ["30mm", "32mm"],
    material: "Rose Gold PVD",
    waterResistance: "50m",
    specs: [
      { label: "Movement", value: "Caliber V-Q2 Quartz" },
      { label: "Crystal", value: "Sapphire" },
      { label: "Dial", value: "Champagne Sunray" },
      { label: "Strap", value: "Mesh Bracelet" },
    ],
  },
];

function lifestyleSafe() {
  return classic;
}

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const bestSellers = products.filter((p) => p.bestSeller);
export const newArrivals = products.filter((p) => p.newArrival);

export const collections = [
  { name: "Luxury Watches", category: "Luxury" as Category, image: hero, count: 12 },
  { name: "Sports Watches", category: "Sports" as Category, image: sport, count: 9 },
  { name: "Smart Watches", category: "Smart" as Category, image: smart, count: 6 },
  { name: "Classic Watches", category: "Classic" as Category, image: classic, count: 14 },
  { name: "Limited Editions", category: "Limited" as Category, image: limited, count: 4 },
];
