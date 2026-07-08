/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Branding {
  name: string;
  logo: string; // Icon name e.g. "Terminal", "Code", "Cpu", etc.
  slogan: string;
  email: string;
  phone: string;
  address: string;
}

export interface Service {
  id: string;
  title: string;
  category: string;
  description: string;
  price: number; // In KES
  billing: 'one-time' | 'monthly';
  icon: string; // Lucide icon name
  features: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  image: string;
  link: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  comment: string;
  rating: number; // 1-5
  avatar: string;
}

export interface Subscription {
  id: string; // CheckoutRequestID or sub_xyz
  serviceId: string;
  serviceTitle: string;
  price: number;
  customerName: string;
  customerPhone: string;
  userId?: string; // Associated User account ID
  status: 'Pending' | 'Completed' | 'Failed';
  checkoutRequestId: string;
  merchantRequestId?: string;
  errorMessage?: string;
  errorCode?: string;
  timestamp: string;
  lastRetryTimestamp?: string;
  retryCount: number;
  mode: 'sandbox' | 'live';
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password?: string;
}

export interface MpesaConfig {
  mpesaMode: 'sandbox' | 'live';
  consumerKey: string;
  consumerSecret: string;
  shortcode: string;
  passkey: string;
  adminPassword?: string;
}

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  password?: string;
  createdAt: string;
}

export interface DbSchema {
  branding: Branding;
  services: Service[];
  projects: Project[];
  testimonials: Testimonial[];
  subscriptions: Subscription[];
  inquiries: Inquiry[];
  config: MpesaConfig;
  users: User[];
  admins?: AdminUser[];
}
