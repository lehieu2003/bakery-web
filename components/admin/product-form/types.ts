export interface ImageItem {
  url: string; // preview URL (blob or remote)
  file?: File; // if pending upload
  isPrimary: boolean;
}

export interface VariantRow {
  id?: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
}
