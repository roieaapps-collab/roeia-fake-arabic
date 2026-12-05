// Roeia Fake Arabic — TypeScript declarations.

export type Locale = 'ar-SA' | 'ar-EG';
export type GenerateKind =
  | 'persons'
  | 'products'
  | 'orders'
  | 'addresses'
  | 'reviews'
  | 'companies'
  | 'stores';

export interface GeneratorOptions {
  /** PRNG seed; the same seed + locale always yields the same sequence. Default 1. */
  seed?: number;
  /** 'ar-SA' (Saudi) or 'ar-EG' (Egyptian). Default 'ar-SA'. */
  locale?: Locale;
}

export interface Person {
  firstName: string;
  lastName: string;
  fullName: string;
  gender: 'male' | 'female';
  email: string;
  phone: string;
}

export interface Address {
  city: string;
  district: string;
  street: string;
  building: number;
  postalCode: string;
  full: string;
}

export interface Product {
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  currency: 'SAR' | 'EGP';
  rating: number;
  stock: number;
  sku: string;
}

export interface Order {
  orderNumber: string;
  customer: string;
  items: number;
  total: number;
  status: string;
  paymentMethod: string;
}

export interface Store {
  name: string;
  city: string;
  rating: number;
}

export interface Review {
  author: string;
  rating: number;
  text: string;
}

export interface Company {
  name: string;
  commercialRegistration: string;
}

export interface HijriDateParts {
  year: number;
  month: number;
  day: number;
}

export interface HijriDateResult {
  gregorian: string;
  hijri: HijriDateParts;
  formatted: string;
}

export interface Generator {
  person(): Person;
  phone(): string;
  email(): string;
  address(): Address;
  category(): string;
  product(): Product;
  order(): Order;
  store(): Store;
  /** Mod-97-valid IBAN for the generator locale (SA24 / EG29). */
  iban(): string;
  /** SA: 15-digit VAT number (3…3). EG: 9-digit tax registration. */
  vatNumber(): string;
  /** SA: 10-digit Luhn-valid ID. EG: structurally valid 14-digit national ID. */
  nationalId(): string;
  hijriDate(): HijriDateResult;
  review(): Review;
  company(): Company;
  generate(kind: 'persons', count: number): Person[];
  generate(kind: 'products', count: number): Product[];
  generate(kind: 'orders', count: number): Order[];
  generate(kind: 'addresses', count: number): Address[];
  generate(kind: 'reviews', count: number): Review[];
  generate(kind: 'companies', count: number): Company[];
  generate(kind: 'stores', count: number): Store[];
}

/** Create a deterministic fake-data generator. Throws on an unsupported locale. */
export declare function createGenerator(options?: GeneratorOptions): Generator;

/** Serialize rows as pretty-printed JSON (2-space indent). */
export declare function toJSON(rows: unknown): string;

/** Serialize rows as CSV with a header row from the first row's keys. */
export declare function toCSV(rows: ReadonlyArray<Record<string, unknown>>): string;

/**
 * Serialize rows as one INSERT statement. Throws when the table name does
 * not match ^[A-Za-z_][A-Za-z0-9_]*$.
 */
export declare function toSQL(
  table: string,
  rows: ReadonlyArray<Record<string, unknown>>
): string;
