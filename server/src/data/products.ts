import type { Product } from "../types.js";

/**
 * Seed data. In the real system this would come from a database;
 * here it lives in memory and resets every time the server restarts.
 */
export const products: Product[] = [
  { id: 1, name: "SOLVIK 3-seat sofa", description: "Deep seat sofa with removable, washable covers.", category: "sofas", price: 7995, stock: 12 },
  { id: 2, name: "SOLVIK armchair", description: "Matching armchair with generous cushions.", category: "sofas", price: 3495, stock: 0 },
  { id: 3, name: "BRANNE corner sofa", description: "Modular corner sofa, choose your own layout.", category: "sofas", price: 12995, stock: 4 },
  { id: 4, name: "LUNDA sofa bed", description: "Two-seat sofa that unfolds into a double bed.", category: "sofas", price: 5995, stock: 7 },
  { id: 5, name: "VIKEN footstool", description: "Footstool with storage under the lid.", category: "sofas", price: 899, stock: 30 },

  { id: 6, name: "HYLLA bookcase", description: "Classic white bookcase with adjustable shelves.", category: "storage", price: 799, stock: 54 },
  { id: 7, name: "HYLLA bookcase, tall", description: "Taller version of the bookcase with extra shelf.", category: "storage", price: 1099, stock: 18 },
  { id: 8, name: "KUBEN shelving unit", description: "Square-compartment shelving unit, fits storage boxes.", category: "storage", price: 649, stock: 1 },
  { id: 9, name: "GARDA wardrobe", description: "Wardrobe with sliding doors and clothes rail.", category: "storage", price: 3995, stock: 6 },
  { id: 10, name: "LÅDA chest of 4 drawers", description: "Solid pine chest of drawers, untreated.", category: "storage", price: 1495, stock: 22 },

  { id: 11, name: "LJUSA floor lamp", description: "Floor lamp with linen shade, gives a soft light.", category: "lighting", price: 549, stock: 40 },
  { id: 12, name: "LJUSA table lamp", description: "Table lamp with linen shade.", category: "lighting", price: 299, stock: 65 },
  { id: 13, name: "STRÅLE pendant lamp", description: "Pendant lamp in woven bamboo.", category: "lighting", price: 449, stock: 9 },
  { id: 14, name: "GLIMT LED strip", description: "Dimmable LED strip for under cabinets.", category: "lighting", price: 199, stock: 120 },

  { id: 15, name: "SOVA bed frame, 160x200", description: "Bed frame in solid birch with slatted base.", category: "beds", price: 3495, stock: 11 },
  { id: 16, name: "SOVA bed frame, 90x200", description: "Single bed frame in solid birch.", category: "beds", price: 1995, stock: 3 },
  { id: 17, name: "DRÖM mattress, medium firm", description: "Pocket spring mattress, medium firm.", category: "beds", price: 2995, stock: 15 },
  { id: 18, name: "NATT bedside table", description: "Bedside table with one drawer.", category: "beds", price: 399, stock: 48 },

  { id: 19, name: "KOKA saucepan set", description: "Stainless steel saucepans, 3 pieces.", category: "kitchen", price: 349, stock: 80 },
  { id: 20, name: "SKÅL serving bowl", description: "Large stoneware serving bowl.", category: "kitchen", price: 129, stock: 140 },
  { id: 21, name: "BORDA dining table", description: "Extendable dining table seats 4-6.", category: "kitchen", price: 2495, stock: 5 },
  { id: 22, name: "BORDA chair", description: "Dining chair in solid oak.", category: "kitchen", price: 795, stock: 24 },
  { id: 23, name: "KNIV chef's knife", description: "Chef's knife with 20 cm blade.", category: "kitchen", price: 249, stock: 2 },

  { id: 24, name: "ÖSTRA garden bench", description: "Two-seat garden bench in acacia.", category: "outdoor", price: 1295, stock: 8 },
  { id: 25, name: "ÖSTRA garden table", description: "Foldable garden table in acacia.", category: "outdoor", price: 995, stock: 10 },
  { id: 26, name: "SOLSKEN parasol", description: "Parasol with tilt function, 300 cm.", category: "outdoor", price: 699, stock: 14 },
];
