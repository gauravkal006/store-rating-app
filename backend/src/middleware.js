const jwt = require('jsonwebtoken');
const { z } = require('zod');

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Missing token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
  next();
};

const passwordRule = z
  .string()
  .min(8, 'Password must be 8-16 characters')
  .max(16, 'Password must be 8-16 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character');

const signupSchema = z.object({
  name: z.string().trim().min(20, 'Name must be 20-60 characters').max(60, 'Name must be 20-60 characters'),
  email: z.string().trim().email('Invalid email address'),
  address: z.string().trim().min(1, 'Address is required').max(400, 'Address max 400 characters'),
  password: passwordRule,
});

const adminUserSchema = signupSchema.extend({
  role: z.enum(['ADMIN', 'USER', 'STORE_OWNER']),
});

const storeSchema = z.object({
  name: z.string().trim().min(20, 'Store name must be 20-60 characters').max(60),
  email: z.string().trim().email('Invalid store email'),
  address: z.string().trim().min(1).max(400),
  ownerId: z.number().int().positive().optional().nullable(),
});

const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: passwordRule,
});

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ message: result.error.issues.map((i) => i.message) });
  }
  req.body = result.data;
  next();
};

module.exports = { authenticate, authorize, validate, signupSchema, adminUserSchema, storeSchema, passwordUpdateSchema };