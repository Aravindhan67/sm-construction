import { client as defaultClient } from '../data/siteData.js';

export const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const indianNumber = new Intl.NumberFormat('en-IN');

export const whatsappLink = (text, number = defaultClient.whatsapp) =>
  `https://wa.me/${String(number || defaultClient.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
