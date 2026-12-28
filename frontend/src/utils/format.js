import { client } from '../data/siteData.js';

export const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const indianNumber = new Intl.NumberFormat('en-IN');

export const whatsappLink = (text) =>
  `https://wa.me/${client.whatsapp}?text=${encodeURIComponent(text)}`;
