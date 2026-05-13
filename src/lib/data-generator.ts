/**
 * Deterministic Indian e-commerce data generator.
 * Uses seeded pseudo-random so the same index always produces the same row —
 * this lets the polling API route be stateless yet consistent.
 */

import type { SaleRow } from "@/types";

// ── Seeded random (no external dependency) ───────────────────────────────────
function sr(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}
function sp<T>(arr: readonly T[], seed: number): T {
  return arr[Math.floor(sr(seed) * arr.length)];
}

// ── Indian data ───────────────────────────────────────────────────────────────
const FIRST_NAMES = [
  "Aarav","Vivaan","Arjun","Rohan","Rahul","Amit","Vikram","Raj","Sanjay","Deepak",
  "Aditya","Shivam","Varun","Nikhil","Akash","Priya","Ananya","Divya","Pooja","Sneha",
  "Neha","Kavya","Riya","Anjali","Sunita","Meera","Kiran","Swati","Ishaan","Kabir",
  "Yash","Harsh","Ravi","Mohit","Gaurav","Tanvi","Shreya","Pallavi","Shruti","Simran",
];

const LAST_NAMES = [
  "Sharma","Patel","Singh","Kumar","Gupta","Joshi","Mehta","Shah","Verma","Agarwal",
  "Reddy","Nair","Iyer","Rao","Mishra","Tiwari","Kapoor","Malhotra","Bose","Das",
  "Mukherjee","Chatterjee","Banerjee","Dubey","Chaudhary","Pillai","Menon","Krishnan",
];

const REGION_DATA = {
  North:   { states:["Delhi","Uttar Pradesh","Punjab","Haryana","Rajasthan"],       cities:["Delhi","Noida","Lucknow","Jaipur","Chandigarh","Agra","Gurugram","Kanpur"] },
  South:   { states:["Tamil Nadu","Karnataka","Kerala","Telangana","Andhra Pradesh"], cities:["Chennai","Bangalore","Hyderabad","Kochi","Coimbatore","Mysuru","Visakhapatnam"] },
  East:    { states:["West Bengal","Odisha","Bihar","Jharkhand","Assam"],            cities:["Kolkata","Patna","Bhubaneswar","Guwahati","Ranchi","Durgapur"] },
  West:    { states:["Maharashtra","Gujarat","Goa"],                                 cities:["Mumbai","Pune","Ahmedabad","Surat","Nagpur","Vadodara","Nashik"] },
  Central: { states:["Madhya Pradesh","Chhattisgarh","Uttarakhand"],                cities:["Bhopal","Indore","Raipur","Gwalior","Jabalpur","Dehradun"] },
} as const;

const CATEGORIES = {
  "Electronics":        { subs:["Smartphones","Laptops","Headphones","Cameras","Tablets"],          products:["Samsung Galaxy S24","iPhone 15 Pro","MacBook Air M3","Sony WH-1000XM5","iPad Pro 12.9","Dell XPS 15","OnePlus 12","Canon EOS R50","Boat Airdopes 141","Realme GT 6T"],              range:[3000,85000] as [number,number] },
  "Fashion":            { subs:["Kurtas","Sarees","Ethnic Wear","Western Wear","Footwear"],          products:["Silk Saree Kanjivaram","Designer Anarkali Suit","Men's Pathani Kurta","Banarasi Dupatta Set","Lehenga Choli","Nehru Jacket","Casual Kurti Cotton","Ethnic Mojari Shoes"],          range:[500,18000]  as [number,number] },
  "Home & Kitchen":     { subs:["Cookware","Appliances","Furniture","Decor","Bedding"],              products:["Prestige Induction Cooktop","Bajaj Mixer Grinder 750W","Teak Wood Coffee Table","Havells Stand Fan","Cotton Bed Sheet","Borosil Glass Set","Pigeon Gas Stove","Wooden Almirah"], range:[800,35000]  as [number,number] },
  "Books & Stationery": { subs:["Fiction","Self-Help","Academic","Notebooks","Art Supplies"],       products:["The Alchemist","Wings of Fire - Kalam","Atomic Habits","NCERT Physics Cl.12","Classmate Notebook Set","Camlin Colour Pencils 48pc","Rich Dad Poor Dad","Ikigai"],               range:[200,2500]   as [number,number] },
  "Sports & Fitness":   { subs:["Cricket","Yoga & Fitness","Cycling","Football","Badminton"],       products:["SG Cricket Bat English Willow","Cosco Football Size 5","Nivia Badminton Racket","Yoga Mat Anti-slip 6mm","Skipping Rope Speed","Resistance Bands Set 5pc","Gym Dumbbell 20kg"], range:[400,45000]  as [number,number] },
};

const SEGMENTS = ["Individual","Business","Enterprise"];
const BASE_DATE = new Date("2024-01-01").getTime();
const REGIONS = Object.keys(REGION_DATA) as Array<keyof typeof REGION_DATA>;
const CAT_NAMES = Object.keys(CATEGORIES) as Array<keyof typeof CATEGORIES>;

export function generateRows(count: number): SaleRow[] {
  const rows: SaleRow[] = [];

  for (let i = 0; i < count; i++) {
    const s = i * 31; // prime stride keeps seeds spread out
    const region   = sp(REGIONS,   s);
    const { states, cities } = REGION_DATA[region];
    const catName  = sp(CAT_NAMES, s + 1);
    const cat      = CATEGORIES[catName];
    const [lo, hi] = cat.range;
    const sales    = parseFloat((lo + sr(s + 2) * (hi - lo)).toFixed(2));
    const disc     = parseFloat((sr(s + 3) * 0.35).toFixed(2));
    const profit   = parseFloat((sales * (0.05 + sr(s + 4) * 0.3) * (1 - disc)).toFixed(2));
    const orderDate = new Date(BASE_DATE + Math.floor(i / 4) * 86400000);

    rows.push({
      orderId:     `IND-2024-${String(i + 10001).padStart(6, "0")}`,
      orderDate:   orderDate.toLocaleDateString("en-IN"),
      shipDate:    orderDate.toLocaleDateString("en-IN"),
      customerName:`${sp(FIRST_NAMES, s + 5)} ${sp(LAST_NAMES, s + 6)}`,
      segment:     sp(SEGMENTS,        s + 7),
      city:        sp(cities,          s + 8),
      state:       sp(states,          s + 9),
      region,
      category:    catName,
      subCategory: sp(cat.subs,        s + 10),
      productName: sp(cat.products,    s + 11),
      sales,
      quantity:    Math.max(1, Math.round(sr(s + 12) * 6 + 1)),
      discount:    disc,
      profit,
      stockCount:  Math.max(1, Math.round(sr(s + 13) * 59 + 1)),
    });
  }

  return rows;
}

// Pre-built at module load time — one cold-start cost, reused for every request
export const ROWS: SaleRow[] = generateRows(800);
