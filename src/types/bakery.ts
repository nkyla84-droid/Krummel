export type OccasionId = 'birthdays' | 'weddings' | 'events' | 'celebrations';

export interface IngredientLine {
  item: string;
  costZar: number;
}

export interface CakeFlavour {
  id: string;
  name: string;
  mixLabel: string;
  frosting: string;
  description: string;
  servesBase: string;
  ingredients: IngredientLine[];
  ingredientCostZar: number;
  baseSellingPriceZar: number;
  image: string;
}

export interface CakeSize {
  id: string;
  label: string;
  dimensions: string;
  serves: string;
  multiplier: number;
}

export interface CakeFinish {
  id: string;
  label: string;
  ingredientCostZar: number;
  sellingAddOnZar: number;
}

export interface TartProduct {
  id: string;
  name: string;
  subtitle: string;
  size: string;
  serves: string;
  description: string;
  ingredients: IngredientLine[];
  ingredientCostZar: number;
  sellingPriceZar: number;
  image: string;
}

export interface OccasionPackage {
  id: string;
  occasion: OccasionId;
  name: string;
  serves: string;
  summary: string;
  includedItems: string[];
  priceZar: number;
}

export interface OccasionTab {
  id: OccasionId;
  label: string;
  headline: string;
  description: string;
  leadTime: string;
  stylingNote: string;
  image: string;
  packages: OccasionPackage[];
}

export type CartItemCategory = 'truffles' | 'cake' | 'tart' | 'package' | 'catering';

export interface CartItem {
  uid: string;
  category: CartItemCategory;
  title: string;
  details: string;
  unitPriceZar: number;
  quantity: number;
  step: number;
  minQuantity: number;
}

export interface RecipeEntry {
  id: string;
  category: 'Truffles' | 'Ina Paarman Cakes' | 'Tarts';
  title: string;
  yieldLabel: string;
  ingredientCostZar: number;
  sellingPriceZar: number;
  markupPercent: number;
  ingredients: IngredientLine[];
  methodSteps: string[];
}
