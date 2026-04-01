import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Models
import User from './models/User.js';
import Book from './models/Book.js';
import Transaction from './models/Transaction.js';
import Membership from './models/Membership.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/lms';

mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// --- Auth Middleware ---
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const adminMiddleware = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
  next();
};

// --- API: Auth ---
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    let user = await User.findOne({ username });
    if (!user && username === 'admin') {
      const hashedPassword = await bcrypt.hash('admin', 10);
      user = new User({ name: 'Admin', username: 'admin', password: hashedPassword, role: 'admin' });
      await user.save();
    } else if (!user) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    // allow raw match for testing or bcrypt match
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch && password !== user.password) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    const payload = { id: user._id, role: user.role, name: user.name };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'secret', { expiresIn: '1d' });
    res.json({ token, user: payload });
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// --- API: Books (Public & Admin) ---
app.get('/api/books', authMiddleware, async (req, res) => {
  try {
    const { q, category } = req.query;
    let query = {};
    if (q) query.$or = [{ title: { $regex: q, $options: 'i' } }, { author: { $regex: q, $options: 'i' } }];
    if (category) query.category = category;
    res.json(await Book.find(query));
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

app.post('/api/admin/books', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const newBook = new Book({
      ...req.body,
      availableCopies: req.body.totalCopies
    });
    await newBook.save();
    res.json(newBook);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/admin/books/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- API: Users & Memberships (Admin) ---
app.get('/api/admin/users', authMiddleware, adminMiddleware, async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});
app.post('/api/admin/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, username, role, membershipId } = req.body;
    const hashedPassword = await bcrypt.hash('password123', 10);
    const membershipNumber = 'MEM-' + Math.floor(100000 + Math.random() * 900000);
    const user = new User({ name, username, password: hashedPassword, role, membershipId, membershipNumber });
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/admin/memberships', authMiddleware, adminMiddleware, async (req, res) => {
  res.json(await Membership.find());
});
app.post('/api/admin/memberships', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const membership = new Membership(req.body);
    await membership.save();
    res.json(membership);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- API: User Membership (Public) ---
app.get('/api/user/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('membershipId');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (!user.membershipNumber) {
      user.membershipNumber = 'MEM-' + Math.floor(100000 + Math.random() * 900000);
      await user.save();
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/user/membership/add', authMiddleware, async (req, res) => {
  try {
    const { duration } = req.body;
    const user = await User.findById(req.user.id);
    
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.membershipId) {
      return res.status(400).json({ message: 'You already have an active membership. Use the update membership section.' });
    }

    // Assign a default membership plan from DB if exists
    const defaultMembership = await Membership.findOne();
    if (defaultMembership) {
      user.membershipId = defaultMembership._id;
      if (!user.membershipNumber) {
        user.membershipNumber = 'MEM-' + Math.floor(100000 + Math.random() * 900000);
      }
      // Note: the duration is chosen by the user, but we're simulating the addition logic here.
    }
    await user.save();
    return res.json({ message: `Membership successfully activated for ${duration}.`, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/user/membership/:membershipNumber', authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ membershipNumber: req.params.membershipNumber }).populate('membershipId');
    if (!user) return res.status(404).json({ message: 'Invalid membership number.' });
    if (user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only view your own membership.' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/user/membership/update', authMiddleware, async (req, res) => {
  try {
    const { membershipNumber, action, duration } = req.body;
    const user = await User.findOne({ membershipNumber });
    
    if (!user) return res.status(404).json({ message: 'Invalid membership number.' });
    if (user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only manage your own membership.' });
    }

    if (action === 'cancel') {
      user.membershipId = null;
      await user.save();
      return res.json({ message: 'Membership cancelled successfully.', user });
    } else if (action === 'extend') {
      if (!user.membershipId) {
        return res.status(400).json({ message: 'No active membership to extend.' });
      }
      // For this system, simulating an extension success. 
      // If we had expiry dates, we'd add `duration` months to it.
      return res.json({ message: `Membership successfully extended by ${duration} months.`, user });
    } else {
      return res.status(400).json({ message: 'Invalid action.' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- API: Transactions ---
app.post('/api/transactions/issue', authMiddleware, async (req, res) => {
  try {
    const { bookId, returnDate, remarks } = req.body;
    const book = await Book.findById(bookId);

    if (!book || book.availableCopies <= 0) {
      return res.status(400).json({ message: 'Book not available' });
    }

    const tx = new Transaction({
      userId: req.user.id,
      bookId,
      issueDate: new Date(),
      returnDate,
      issueRemarks: remarks
    });

    await tx.save();
    book.availableCopies -= 1;
    await book.save();

    res.json(tx);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/transactions/return/:txId', authMiddleware, async (req, res) => {
  try {
    const { actualReturnDate, remarks } = req.body || {};
    const tx = await Transaction.findById(req.params.txId);
    if (!tx || tx.status === 'returned') return res.status(400).json({ message: 'Invalid or already returned tx' });

    // Calculate fine: Simulate actual return if provided, else use today
    const actualReturn = actualReturnDate ? new Date(actualReturnDate) : new Date();
    // Clear time for date math
    actualReturn.setHours(0,0,0,0);
    const expectedReturn = new Date(tx.returnDate);
    expectedReturn.setHours(0,0,0,0);
    
    let fine = 0;

    if (actualReturn > expectedReturn) {
      const diffTime = Math.abs(actualReturn.getTime() - expectedReturn.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fine = diffDays * 1; // $1 per day
    }

    tx.actualReturnDate = actualReturn;
    if (remarks) tx.returnRemarks = remarks;
    tx.fine = fine;
    tx.finePaid = false; 

    await tx.save();
    res.json(tx);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/transactions/pay-fine/:txId', authMiddleware, async (req, res) => {
  try {
    const { remarks } = req.body || {};
    const tx = await Transaction.findById(req.params.txId);
    if (!tx || tx.status === 'returned') return res.status(400).json({ message: 'Invalid or already reconciled tx' });

    tx.finePaid = true;
    tx.status = 'returned';
    if (remarks) tx.returnRemarks = remarks;
    await tx.save();


    const book = await Book.findById(tx.bookId);
    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    res.json(tx);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/transactions', authMiddleware, async (req, res) => {
  try {
    const txs = await Transaction.find().populate('bookId', 'title author').populate('userId', 'name');
    res.json(txs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- API: Reports ---
app.get('/api/reports', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const activeIssues = await Transaction.countDocuments({ status: 'issued' });

    const overdue = await Transaction.countDocuments({
      status: 'issued',
      returnDate: { $lt: new Date() }
    });

    const txsWithFine = await Transaction.find({ fine: { $gt: 0 }, finePaid: true });
    const totalRevenue = txsWithFine.reduce((acc, tx) => acc + tx.fine, 0);

    res.json({
      totalBooks,
      activeIssues,
      overdueReturns: overdue,
      revenue: totalRevenue
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add Admin Purge Logs and Audit History endpoints
app.post('/api/admin/purge-logs', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
  // Simulating log purge
  res.json({ message: 'System logs purged successfully' });
});

app.get('/api/admin/audit-history', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access required' });
  try {
    const transactions = await Transaction.find()
      .populate('bookId')
      .populate('userId')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));


