import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import nodemailer from 'nodemailer';
import logger from '../logger.js';

const router = Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Injected from server.js via router.locals
const getCollections = (req) => ({
  users: req.app.locals.users,
  otpStore: req.app.locals.otpStore,
});

router.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { users } = getCollections(req);
    const existing = await users.findOne({ email });
    if (existing) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = { email, password: hashedPassword, id: crypto.randomUUID(), createdAt: new Date() };
    await users.insertOne(user);
    logger.info(`New user signed up: ${email}`);
    res.json({ user: { id: user.id, email: user.email, displayName: '', avatarColor: 'cyan' } });
  } catch (error) {
    logger.error(`Signup error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

router.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { users } = getCollections(req);
    const user = await users.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });

    logger.info(`User signed in: ${email}`);
    res.json({ user: { id: user.id, email: user.email, displayName: user.displayName || '', avatarColor: user.avatarColor || 'cyan', avatarImage: user.avatarImage || null } });
  } catch (error) {
    logger.error(`Signin error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'email required' });
    const { otpStore } = getCollections(req);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await otpStore.deleteMany({ email });
    await otpStore.insertOne({ email, otp, createdAt: new Date() });

    await transporter.sendMail({
      from: `"FullStack Auto Architect" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your OTP Code',
      html: `<p>Your OTP is: <strong>${otp}</strong>. It expires in 5 minutes.</p>`,
    });

    logger.info(`OTP sent to: ${email}`);
    res.json({ success: true, otp }); // otp returned so client can display it
  } catch (error) {
    logger.error(`Send OTP error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

router.post('/google-otp', async (req, res) => {
  try {
    const { credential } = req.body;
    const { otpStore } = getCollections(req);
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
    const { email } = ticket.getPayload();

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await otpStore.deleteMany({ email });
    await otpStore.insertOne({ email, otp, createdAt: new Date() });

    await transporter.sendMail({
      from: `"Backend Builder Pro" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your OTP Code',
      html: `<p>Your OTP is: <strong>${otp}</strong>. It expires in 5 minutes.</p>`,
    });

    logger.info(`OTP sent to: ${email}`);
    res.json({ success: true, email });
  } catch (error) {
    logger.error(`Google OTP error: ${error.message}`);
    res.status(400).json({ error: error.message });
  }
});

router.post('/google-verify', async (req, res) => {
  try {
    const { email, otp } = req.body;
    const { users, otpStore } = getCollections(req);
    const record = await otpStore.findOne({ email, otp });
    if (!record) return res.status(400).json({ error: 'Invalid or expired OTP' });

    await otpStore.deleteMany({ email });

    let user = await users.findOne({ email });
    if (!user) {
      const newUser = { id: crypto.randomUUID(), email, provider: 'google', createdAt: new Date() };
      await users.insertOne(newUser);
      user = newUser;
      logger.info(`New Google user created: ${email}`);
    }

    res.json({ user: { id: user.id, email: user.email, displayName: user.displayName || '', avatarColor: user.avatarColor || 'cyan', avatarImage: user.avatarImage || null } });
  } catch (error) {
    logger.error(`Google verify error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

router.put('/profile', async (req, res) => {
  try {
    const { userId, email: userEmail, displayName, avatarColor, currentPassword, newPassword, deleteAccount } = req.body;
    const { users } = getCollections(req);

    let user = userId ? await users.findOne({ id: userId }) : null;
    if (!user && userEmail) user = await users.findOne({ email: userEmail });
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (deleteAccount) {
      await users.deleteOne({ email: user.email });
      logger.info(`Account deleted: ${user.email}`);
      return res.json({ success: true });
    }

    const updateFields = {};
    if (displayName !== undefined) updateFields.displayName = displayName;
    if (avatarColor !== undefined) updateFields.avatarColor = avatarColor;
    if (req.body.avatarImage !== undefined) updateFields.avatarImage = req.body.avatarImage;

    if (newPassword) {
      if (!user.password) return res.status(400).json({ error: 'Password change not available for Google accounts' });
      const valid = await bcrypt.compare(currentPassword || '', user.password);
      if (!valid) return res.status(400).json({ error: 'Current password is incorrect' });
      updateFields.password = await bcrypt.hash(newPassword, 10);
    }

    if (Object.keys(updateFields).length > 0) {
      await users.updateOne({ email: user.email }, { $set: updateFields });
    }

    logger.info(`Profile updated: ${user.email}`);
    res.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: displayName !== undefined ? displayName : (user.displayName || ''),
        avatarColor: avatarColor !== undefined ? avatarColor : (user.avatarColor || 'cyan'),
        avatarImage: req.body.avatarImage !== undefined ? req.body.avatarImage : (user.avatarImage || null),
      },
    });
  } catch (error) {
    logger.error(`Profile update error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

export default router;
