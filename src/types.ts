export interface Product {
  id: number;
  name: string;
  sn: string;
  type: string;
  status: string;
  warrantyStart: string;
  warrantyEnd: string;
  priceUSD: number;
  priceUAH: number;
  orderId: number;
}

export interface Order {
  id: number;
  name: string;
  createdAt: string;
  products: number[];
}