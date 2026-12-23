import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { logActivity } from '../utils/activityLogger.js';

export async function registerClient(req, res, next) {
  try {
    const { name, email, password, company, phone, industry, jobTitle } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'client',
      company: company || '',
      phone: phone || '',
      industry: industry || '',
      jobTitle: jobTitle || '',
      lastLoginAt: new Date(),
    });

    await logActivity({
      actor: user._id,
      client: user._id,
      type: 'client_registered',
      summary: `${user.name}${user.company ? ` (${user.company})` : ''} registered as a new client`,
    });

    const token = signToken(user);

    res.status(201).json({
      message: 'Registration successful. Welcome to ClientPulse!',
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: 'Your account is currently deactivated. Please contact an administrator.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken(user);

    res.json({
      message: 'Signed in successfully.',
      token,
      user: user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res) {
  res.json({ user: req.user.toSafeJSON() });
}

export async function updateProfile(req, res, next) {
  try {
    const allowedFields = ['name', 'company', 'phone', 'industry', 'jobTitle'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        req.user[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
    }
    await req.user.save();

    res.json({
      message: 'Profile updated successfully.',
      user: req.user.toSafeJSON(),
    });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    next(error);
  }
}
