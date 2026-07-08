/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { DbSchema, Service, Subscription, Inquiry, Branding, MpesaConfig, AdminUser, Project, Testimonial } from './src/types';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

const launchedScript = process.argv[1] ? path.resolve(process.argv[1]) : process.cwd();
const projectRoot = path.basename(launchedScript) === 'server.cjs'
  ? path.resolve(path.dirname(launchedScript), '..')
  : path.dirname(launchedScript);

const DB_PATH = path.join(projectRoot, 'src', 'db.json');

// Helper to read JSON DB
function readDb(): DbSchema {
  try {
    if (!fs.existsSync(DB_PATH)) {
      // In case file was deleted or doesn't exist
      throw new Error('Database file does not exist');
    }
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    const db = JSON.parse(data) as DbSchema;
    if (!db.users) db.users = [];
    if (!db.config.adminPassword) db.config.adminPassword = "admin";
    if (!db.admins) {
      db.admins = [
        {
          id: 'admin_default',
          username: 'admin',
          name: 'System Admin',
          password: db.config.adminPassword || 'admin',
          createdAt: new Date().toISOString()
        }
      ];
    }
    return db;
  } catch (error) {
    console.error('Error reading DB:', error);
    // Return empty structure as fallback
    return {
      branding: {
        name: "Infinity Hub Tech Solutions",
        logo: "Globe2",
        slogan: "We build websites, backend systems, frontend apps, and POS solutions for modern businesses",
        email: "hello@infinityhubtech.com",
        phone: "+254 700 000 000",
        address: "Nairobi, Kenya"
      },
      services: [],
      projects: [],
      testimonials: [],
      subscriptions: [],
      inquiries: [],
      users: [],
      admins: [
        {
          id: 'admin_default',
          username: 'admin',
          name: 'System Admin',
          password: "admin",
          createdAt: new Date().toISOString()
        }
      ],
      config: {
        mpesaMode: "sandbox",
        consumerKey: "",
        consumerSecret: "",
        shortcode: "174379",
        passkey: "bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919",
        adminPassword: "admin"
      }
    };
  }
}

// Helper to write JSON DB
function writeDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing DB:', error);
  }
}

// 1. Branding Endpoints
app.get('/api/branding', (req, res) => {
  const db = readDb();
  res.json(db.branding);
});

app.post('/api/branding', (req, res) => {
  const { name, logo, slogan, email, phone, address } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Company Name is required' });
  }
  const db = readDb();
  db.branding = {
    name,
    logo: logo || "Terminal",
    slogan: slogan || "",
    email: email || "",
    phone: phone || "",
    address: address || ""
  };
  writeDb(db);
  res.json({ message: 'Branding updated successfully', branding: db.branding });
});

// 2. Services Endpoints
app.get('/api/services', (req, res) => {
  const db = readDb();
  res.json(db.services);
});

app.post('/api/services', (req, res) => {
  const { title, category, description, price, billing, icon, features } = req.body;
  if (!title || !price || !description) {
    return res.status(400).json({ error: 'Title, Price, and Description are required' });
  }

  const db = readDb();
  const newService: Service = {
    id: `srv_${Date.now()}`,
    title,
    category: category || 'General',
    description,
    price: Number(price),
    billing: billing === 'monthly' ? 'monthly' : 'one-time',
    icon: icon || 'Code',
    features: Array.isArray(features) ? features : []
  };

  db.services.push(newService);
  writeDb(db);
  res.status(201).json({ message: 'Service added successfully', service: newService });
});

app.delete('/api/services/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const initialLen = db.services.length;
  db.services = db.services.filter(s => s.id !== id);

  if (db.services.length === initialLen) {
    return res.status(404).json({ error: 'Service not found' });
  }

  writeDb(db);
  res.json({ message: 'Service deleted successfully' });
});

// 3. Portfolio Endpoints
app.get('/api/portfolio', (req, res) => {
  const db = readDb();
  res.json(db.projects);
});

app.post('/api/portfolio', (req, res) => {
  const { title, description, category, tags, image, link } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: 'Title and Description are required' });
  }

  const db = readDb();
  const newProject: Project = {
    id: `proj_${Date.now()}`,
    title,
    description,
    category: category || 'Web App',
    tags: Array.isArray(tags) ? tags : [],
    image: image || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80',
    link: link || '#contact'
  };

  db.projects.push(newProject);
  writeDb(db);
  res.status(201).json({ message: 'Project added successfully', project: newProject });
});

app.delete('/api/portfolio/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const initialLen = db.projects.length;
  db.projects = db.projects.filter(p => p.id !== id);

  if (db.projects.length === initialLen) {
    return res.status(404).json({ error: 'Project not found' });
  }

  writeDb(db);
  res.json({ message: 'Project deleted successfully' });
});

// 4. Testimonials Endpoints
app.get('/api/testimonials', (req, res) => {
  const db = readDb();
  res.json(db.testimonials);
});

app.post('/api/testimonials', (req, res) => {
  const { name, role, company, comment, rating, avatar } = req.body;
  if (!name || !comment) {
    return res.status(400).json({ error: 'Name and comment are required' });
  }

  const db = readDb();
  const newTestimonial: Testimonial = {
    id: `test_${Date.now()}`,
    name,
    role: role || 'Client',
    company: company || 'Company',
    comment,
    rating: Number(rating) || 5,
    avatar: avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
  };

  db.testimonials.push(newTestimonial);
  writeDb(db);
  res.status(201).json({ message: 'Testimonial added successfully', testimonial: newTestimonial });
});

app.delete('/api/testimonials/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const initialLen = db.testimonials.length;
  db.testimonials = db.testimonials.filter(t => t.id !== id);

  if (db.testimonials.length === initialLen) {
    return res.status(404).json({ error: 'Testimonial not found' });
  }

  writeDb(db);
  res.json({ message: 'Testimonial deleted successfully' });
});

// 5. Contact Form Inquiry Endpoint
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, Email, and Message are required' });
  }

  const db = readDb();
  const newInquiry: Inquiry = {
    id: `inq_${Date.now()}`,
    name,
    email,
    subject: subject || 'General Inquiry',
    message,
    timestamp: new Date().toISOString()
  };

  db.inquiries.push(newInquiry);
  writeDb(db);
  res.status(201).json({ message: 'Thank you for contacting us! We will get back to you shortly.', inquiry: newInquiry });
});

app.get('/api/contact', (req, res) => {
  const db = readDb();
  res.json(db.inquiries);
});

// 6. Subscriptions Endpoints (Admin History)
app.get('/api/subscriptions', (req, res) => {
  const db = readDb();
  // Sort descending by timestamp
  const sorted = [...db.subscriptions].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  res.json(sorted);
});

// 7. M-Pesa Configuration Endpoints
app.get('/api/mpesa/config', (req, res) => {
  const db = readDb();
  res.json({
    mpesaMode: db.config.mpesaMode,
    shortcode: db.config.shortcode,
    // Hide details for security, but indicate presence
    hasConsumerKey: !!db.config.consumerKey,
    hasConsumerSecret: !!db.config.consumerSecret,
    hasPasskey: !!db.config.passkey
  });
});

app.post('/api/mpesa/config', (req, res) => {
  const { mpesaMode, consumerKey, consumerSecret, shortcode, passkey, adminPassword } = req.body;
  
  if (mpesaMode && mpesaMode !== 'sandbox' && mpesaMode !== 'live') {
    return res.status(400).json({ error: 'Invalid mode. Must be sandbox or live.' });
  }

  const db = readDb();
  
  if (mpesaMode) db.config.mpesaMode = mpesaMode;
  if (shortcode) db.config.shortcode = shortcode;
  
  // Only update fields if they are provided (prevent wiping them if user edits some parameters)
  if (consumerKey !== undefined) db.config.consumerKey = consumerKey;
  if (consumerSecret !== undefined) db.config.consumerSecret = consumerSecret;
  if (passkey !== undefined) db.config.passkey = passkey;
  if (adminPassword !== undefined) db.config.adminPassword = adminPassword;

  writeDb(db);
  res.json({ message: 'M-Pesa credentials and configurations updated successfully' });
});

// User Authentication Endpoints
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ error: 'All fields (Name, Email, Phone, Password) are required' });
  }

  // Format phone to match subscription formatting if possible
  let formattedPhone = phone.trim().replace(/[\s\+\-]/g, '');
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '254' + formattedPhone.substring(1);
  } else if (formattedPhone.startsWith('7') || formattedPhone.startsWith('1')) {
    formattedPhone = '254' + formattedPhone;
  }

  const db = readDb();
  const existingUser = db.users.find(u => u.email === email || u.phone === formattedPhone);
  if (existingUser) {
    return res.status(400).json({ error: 'A user with this Email or Phone Number already exists' });
  }

  const newUser = {
    id: `usr_${Date.now()}`,
    name,
    email,
    phone: formattedPhone,
    password // Simple password storage for sandbox/developer platform
  };

  db.users.push(newUser);
  writeDb(db);

  // Return user details without password
  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json({ message: 'Registration successful!', user: userWithoutPassword });
});

app.post('/api/auth/login', (req, res) => {
  const { emailOrPhone, password } = req.body;
  if (!emailOrPhone || !password) {
    return res.status(400).json({ error: 'Email/Phone and Password are required' });
  }

  let formattedSearch = emailOrPhone.trim();
  let formattedPhone = emailOrPhone.trim().replace(/[\s\+\-]/g, '');
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '254' + formattedPhone.substring(1);
  } else if (formattedPhone.startsWith('7') || formattedPhone.startsWith('1')) {
    formattedPhone = '254' + formattedPhone;
  }

  const db = readDb();
  const user = db.users.find(u => 
    u.email.toLowerCase() === formattedSearch.toLowerCase() || 
    u.phone === formattedPhone
  );

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid Email/Phone or Password' });
  }

  const { password: _, ...userWithoutPassword } = user;
  res.json({ message: 'Login successful!', user: userWithoutPassword });
});

// Admin Authentication/Password Endpoints
app.post('/api/admin/verify-password', (req, res) => {
  const { username, password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Password is required' });
  }

  const db = readDb();
  if (!db.admins) {
    db.admins = [
      {
        id: 'admin_default',
        username: 'admin',
        name: 'System Admin',
        password: db.config.adminPassword || 'admin',
        createdAt: new Date().toISOString()
      }
    ];
  }

  // If username is provided, match exactly. Otherwise, check if passcode matches ANY administrator's password
  let admin;
  if (username) {
    const cleanUsername = username.trim().toLowerCase();
    admin = db.admins.find(a => a.username.toLowerCase() === cleanUsername);
  } else {
    admin = db.admins.find(a => a.password === password);
  }

  if (admin && admin.password === password) {
    return res.json({ 
      success: true, 
      message: 'Access granted', 
      admin: { id: admin.id, username: admin.username, name: admin.name } 
    });
  } else {
    return res.status(401).json({ error: 'Incorrect username or password' });
  }
});

app.get('/api/admin/list', (req, res) => {
  const db = readDb();
  if (!db.admins) {
    db.admins = [
      {
        id: 'admin_default',
        username: 'admin',
        name: 'System Admin',
        password: db.config.adminPassword || 'admin',
        createdAt: new Date().toISOString()
      }
    ];
  }
  const adminsWithoutPasswords = db.admins.map(({ password: _, ...rest }) => rest);
  res.json(adminsWithoutPasswords);
});

app.post('/api/admin/add', (req, res) => {
  const { username, name, password } = req.body;
  if (!username || !name || !password) {
    return res.status(400).json({ error: 'Username, Name, and Password are required' });
  }

  const cleanUsername = username.trim().toLowerCase();
  const db = readDb();
  if (!db.admins) {
    db.admins = [
      {
        id: 'admin_default',
        username: 'admin',
        name: 'System Admin',
        password: db.config.adminPassword || 'admin',
        createdAt: new Date().toISOString()
      }
    ];
  }

  if (db.admins.some(a => a.username.toLowerCase() === cleanUsername)) {
    return res.status(400).json({ error: 'An administrator with this username already exists' });
  }

  const newAdmin = {
    id: `admin_${Date.now()}`,
    username: cleanUsername,
    name: name.trim(),
    password,
    createdAt: new Date().toISOString()
  };

  db.admins.push(newAdmin);
  writeDb(db);

  res.status(201).json({ 
    message: 'Administrator created successfully!', 
    admin: { id: newAdmin.id, username: newAdmin.username, name: newAdmin.name } 
  });
});

app.delete('/api/admin/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  if (!db.admins) return res.status(404).json({ error: 'No administrators found' });

  if (db.admins.length <= 1) {
    return res.status(400).json({ error: 'Cannot delete the only remaining administrator account' });
  }

  const index = db.admins.findIndex(a => a.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Administrator not found' });
  }

  db.admins.splice(index, 1);
  writeDb(db);
  res.json({ message: 'Administrator removed successfully' });
});

app.post('/api/admin/change-password', (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword) {
    return res.status(400).json({ error: 'New password is required' });
  }

  const db = readDb();
  db.config.adminPassword = newPassword;
  writeDb(db);
  res.json({ success: true, message: 'Admin password updated successfully' });
});

// Get User Specific Subscriptions (also pulls legacy subscriptions matching user phone for seamless UX)
app.get('/api/users/:userId/subscriptions', (req, res) => {
  const { userId } = req.params;
  const db = readDb();
  
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Filter subscriptions that either belong to this userId or match user's phone, and are completed (real subscriptions, not raw STK push logs)
  const userSubs = db.subscriptions.filter(s => 
    (s.userId === userId || s.customerPhone === user.phone) &&
    s.status === 'Completed'
  );

  // Sort descending by timestamp
  const sorted = [...userSubs].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  res.json(sorted);
});

// M-Pesa Utility Functions for Live Daraja API
async function getMpesaToken(consumerKey: string, consumerSecret: string, mode: 'sandbox' | 'live'): Promise<string> {
  const credentials = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
  const host = mode === 'live' ? 'api.safaricom.co.ke' : 'sandbox.safaricom.co.ke';
  const url = `https://${host}/oauth/v1/generate?grant_type=client_credentials`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to generate M-Pesa OAuth token: ${response.statusText}. Details: ${errText}`);
  }

  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

// 8. Initiate STK Push Endpoint
app.post('/api/mpesa/stkpush', async (req, res) => {
  const { serviceId, phone, name, userId } = req.body;
  
  if (!serviceId || !phone || !name) {
    return res.status(400).json({ error: 'Service ID, Phone Number, and Customer Name are required' });
  }

  // Format phone number to 2547XXXXXXXX or 2541XXXXXXXX or 254700000000
  let formattedPhone = phone.trim().replace(/[\s\+\-]/g, '');
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '254' + formattedPhone.substring(1);
  } else if (formattedPhone.startsWith('7') || formattedPhone.startsWith('1')) {
    formattedPhone = '254' + formattedPhone;
  }

  if (!/^254[71][0-9]{8}$/.test(formattedPhone)) {
    return res.status(400).json({ error: 'Invalid Safaricom phone format. Must be like 07XXXXXXXX, 01XXXXXXXX, or 2547XXXXXXXX' });
  }

  const db = readDb();
  const service = db.services.find(s => s.id === serviceId);
  if (!service) {
    return res.status(404).json({ error: 'Service not found' });
  }

  if (!db.config.consumerKey || !db.config.consumerSecret) {
    return res.status(400).json({ 
      error: 'M-Pesa API integration keys are not configured.',
      details: 'Please log in to the Admin Dashboard and configure your Safaricom Consumer Key and Secret to initiate a live STK push.'
    });
  }

  const mode = db.config.mpesaMode;

  // Let's create a subscription model
  const checkoutRequestId = `ws_CO_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const amount = service.price;

  const newSub: Subscription = {
    id: checkoutRequestId,
    serviceId: service.id,
    serviceTitle: service.title,
    price: amount,
    customerName: name,
    customerPhone: formattedPhone,
    userId,
    status: 'Pending',
    checkoutRequestId,
    timestamp: new Date().toISOString(),
    retryCount: req.body.retryCount || 0,
    mode
  };

  // ----------------------------------------------------
  // SCENARIO B: Live Mode with Safaricom Daraja API
  // ----------------------------------------------------
  try {
    const token = await getMpesaToken(db.config.consumerKey, db.config.consumerSecret, db.config.mpesaMode);
    
    // Generate Timestamp YYYYMMDDHHmmss in East African Time (UTC+3)
    const now = new Date();
    // Offset for Nairobi UTC+3
    const eatOffset = 3 * 60 * 60 * 1000;
    const eatDate = new Date(now.getTime() + eatOffset);
    const timestamp = eatDate.toISOString().replace(/[^0-9]/g, '').slice(0, 14);

    const passkey = db.config.passkey;
    const shortcode = db.config.shortcode;
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');

    const appUrl = process.env.APP_URL || `https://${req.headers.host}`;
    const callbackUrl = `${appUrl}/api/mpesa/callback`;

    const host = db.config.mpesaMode === 'live' ? 'api.safaricom.co.ke' : 'sandbox.safaricom.co.ke';
    const stkUrl = `https://${host}/mpesa/stkpush/v1/processrequest`;

    const stkBody = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(amount), // Daraja API requires integers for Sandbox usually or strict cents handling
      PartyA: formattedPhone,
      PartyB: shortcode,
      PhoneNumber: formattedPhone,
      CallBackURL: callbackUrl,
      AccountReference: "TechNovateHub",
      TransactionDesc: `Subscription for ${service.title.substring(0, 20)}`
    };

    console.log('Sending STK push body to Safaricom:', { ...stkBody, Password: '[HIDDEN]' });

    const response = await fetch(stkUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(stkBody)
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Safaricom STK request failed: ${response.statusText}. Details: ${errText}`);
    }

    const mpesaRes = (await response.json()) as {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResponseCode: string;
      ResponseDescription: string;
      CustomerMessage: string;
    };

    console.log('Safaricom Daraja API STK Success response:', mpesaRes);

    if (mpesaRes.ResponseCode === '0') {
      newSub.id = mpesaRes.CheckoutRequestID;
      newSub.checkoutRequestId = mpesaRes.CheckoutRequestID;
      newSub.merchantRequestId = mpesaRes.MerchantRequestID;
      
      db.subscriptions.push(newSub);
      writeDb(db);

      return res.json({
        success: true,
        checkoutRequestId: mpesaRes.CheckoutRequestID,
        customerMessage: mpesaRes.CustomerMessage || mpesaRes.ResponseDescription,
        mode: db.config.mpesaMode
      });
    } else {
      throw new Error(`M-Pesa API rejected checkout request: Code ${mpesaRes.ResponseCode} - ${mpesaRes.ResponseDescription}`);
    }

  } catch (error: any) {
    console.error('STK Push Error:', error);
    // Return detailed error for retry analysis
    return res.status(500).json({
      error: 'M-Pesa STK Push Gateway Error',
      details: error.message || 'Unknown network error',
      code: 'GATEWAY_ERROR'
    });
  }
});

// Helper to translate Safaricom error codes
function getErrorDescForCode(code: string): string {
  const errorMap: Record<string, string> = {
    "1032": "Request cancelled by user (Wrong/Cancelled PIN entry on mobile).",
    "1": "Insufficient funds in subscriber account to complete transaction.",
    "2001": "Invalid M-Pesa PIN entered by user.",
    "1037": "Timeout waiting for user response (Did not enter PIN within 30s limit).",
    "999": "Simulated Connection Drop / Transient Daraja server timeout.",
    "1019": "Transaction expired/timed out in Safaricom routing queue.",
    "26": "Internal System error occurred on Safaricom checkout engine.",
    "0": "Success"
  };
  return errorMap[code] || `Safaricom Daraja Error: Code ${code}`;
}

// 9. Status Polling Endpoint (with highly realistic simulated sandbox progress)
app.get('/api/mpesa/status/:checkoutRequestId', (req, res) => {
  const { checkoutRequestId } = req.params;
  const db = readDb();
  const sub = db.subscriptions.find(s => s.checkoutRequestId === checkoutRequestId);

  if (!sub) {
    return res.status(404).json({ error: 'Subscription transaction not found' });
  }

  // If already decided, return it
  if (sub.status !== 'Pending') {
    return res.json(sub);
  }

  // For live mode, the client is polling, but since Safaricom uses POST Callback webhooks, we wait for callback to update.
  // Optionally, we could run a real query command to Safaricom's transaction query API, but that requires extra credentials.
  // For most Daraja integrations, polling this internal callback state is the standard workflow!
  res.json(sub);
});

// 10. M-Pesa Callback Webhook (Safaricom calls this on completion)
app.post('/api/mpesa/callback', (req, res) => {
  console.log('M-Pesa Callback Webhook Triggered:', JSON.stringify(req.body, null, 2));

  try {
    const callbackData = req.body.Body?.stkCallback;
    if (!callbackData) {
      return res.status(400).json({ error: 'Invalid Safaricom Callback Structure' });
    }

    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc } = callbackData;
    const db = readDb();
    const subIndex = db.subscriptions.findIndex(s => s.checkoutRequestId === CheckoutRequestID);

    if (subIndex === -1) {
      console.warn(`No subscription record matches CheckoutRequestID: ${CheckoutRequestID}`);
      return res.json({ ResultCode: 0, ResultDesc: "Accepted but unmatched" });
    }

    const sub = db.subscriptions[subIndex];
    if (ResultCode === 0) {
      sub.status = 'Completed';
      console.log(`Payment successful for subscription ${sub.id}. Amount KES ${sub.price}`);
    } else {
      sub.status = 'Failed';
      sub.errorCode = String(ResultCode);
      sub.errorMessage = ResultDesc || getErrorDescForCode(String(ResultCode));
      console.log(`Payment failed for subscription ${sub.id}. Code: ${ResultCode} - ${ResultDesc}`);
    }

    db.subscriptions[subIndex] = sub;
    writeDb(db);

    res.json({ ResultCode: 0, ResultDesc: "Callback processed successfully" });
  } catch (error) {
    console.error('Error handling Safaricom callback:', error);
    res.status(500).json({ error: 'Internal callback server error' });
  }
});

// 11. Endpoint to manually trigger simulated callback outcomes (for Sandbox user playground testing)
app.post('/api/mpesa/simulate-callback', (req, res) => {
  const { checkoutRequestId, resultCode } = req.body;
  if (!checkoutRequestId || resultCode === undefined) {
    return res.status(400).json({ error: 'checkoutRequestId and resultCode are required' });
  }

  const db = readDb();
  const subIndex = db.subscriptions.findIndex(s => s.checkoutRequestId === checkoutRequestId);
  if (subIndex === -1) {
    return res.status(404).json({ error: 'Subscription transaction not found' });
  }

  const sub = db.subscriptions[subIndex];
  if (resultCode === 0) {
    sub.status = 'Completed';
    sub.errorCode = undefined;
    sub.errorMessage = undefined;
  } else {
    sub.status = 'Failed';
    sub.errorCode = String(resultCode);
    sub.errorMessage = getErrorDescForCode(String(resultCode));
  }

  db.subscriptions[subIndex] = sub;
  writeDb(db);

  res.json({ message: 'Callback simulated successfully', subscription: sub });
});

async function startServer() {
  // Vite Dev Server / Prod Server Routing
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(projectRoot, 'dist');
    app.use(express.static(distPath));
    // SPA Fallback
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fullstack Express Server active at http://localhost:${PORT}`);
  });
}

startServer();
