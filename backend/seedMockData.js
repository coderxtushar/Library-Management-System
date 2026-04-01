import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Book from './models/Book.js';
import Transaction from './models/Transaction.js';
import User from './models/User.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/lms';

const mockBooks = [
  { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'book', totalCopies: 5, availableCopies: 5 },
  { title: 'Inception', author: 'Christopher Nolan', category: 'movie', totalCopies: 3, availableCopies: 3 },
  { title: '1984', author: 'George Orwell', category: 'book', totalCopies: 4, availableCopies: 4 },
  { title: 'The Matrix', author: 'Lana & Lilly Wachowski', category: 'movie', totalCopies: 2, availableCopies: 2 },
  { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'book', totalCopies: 6, availableCopies: 6 },
  { title: 'Pulp Fiction', author: 'Quentin Tarantino', category: 'movie', totalCopies: 3, availableCopies: 3 },
  { title: 'Brave New World', author: 'Aldous Huxley', category: 'book', totalCopies: 4, availableCopies: 3 },
  { title: 'The Godfather', author: 'Francis Ford Coppola', category: 'movie', totalCopies: 2, availableCopies: 1 },
  { title: 'Sapiens', author: 'Yuval Noah Harari', category: 'book', totalCopies: 10, availableCopies: 9 },
];

const seedData = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Cleaning up existing books and transactions...');
    await Book.deleteMany({});
    await Transaction.deleteMany({});

    // Insert books
    console.log('Inserting mock books...');
    const savedBooks = await Book.insertMany(mockBooks);

    // Fetch users
    console.log('Fetching users...');
    const users = await User.find({ username: { $in: ['admin', 'rajesh', 'anita'] } });
    const userMap = {};
    users.forEach(u => userMap[u.username] = u._id);

    if (!userMap['admin'] || !userMap['rajesh']) {
        console.error('Expected users (admin, rajesh) not found. Please run seedUsers.js first.');
        process.exit(1);
    }

    // Create Transactions
    const now = new Date();
    const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);
    const twentyDaysAgo = new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000);
    const fifteenDaysAgo = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);
    const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    const futureDate = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
    const pastDueDate = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

    const finalTransactions = [
      {
        userId: userMap['rajesh'],
        bookId: savedBooks[0]._id, 
        issueDate: twentyDaysAgo,
        returnDate: tenDaysAgo,
        actualReturnDate: tenDaysAgo,
        status: 'returned',
        fine: 0,
        finePaid: true,
        issueRemarks: 'First time borrow',
        returnRemarks: 'Good condition'
      },
      {
        userId: userMap['anita'],
        bookId: savedBooks[2]._id,
        issueDate: twentyDaysAgo,
        returnDate: fifteenDaysAgo, 
        actualReturnDate: fiveDaysAgo,
        status: 'returned',
        fine: 50, // 10 days late * 5
        finePaid: true,
        issueRemarks: '',
        returnRemarks: 'Sorry for late return'
      },
      {
        userId: userMap['rajesh'],
        bookId: savedBooks[6]._id,
        issueDate: fiveDaysAgo,
        returnDate: futureDate,
        status: 'issued',
        issueRemarks: 'Research project'
      },
      {
        userId: userMap['anita'],
        bookId: savedBooks[7]._id,
        issueDate: twentyDaysAgo,
        returnDate: pastDueDate,
        status: 'issued',
        issueRemarks: 'Movie night'
      },
      {
        userId: userMap['admin'],
        bookId: savedBooks[8]._id,
        issueDate: now,
        returnDate: futureDate,
        status: 'issued',
        issueRemarks: 'Admin reference'
      }
    ];

    console.log('Inserting mock transactions...');
    await Transaction.insertMany(finalTransactions);

    console.log('Mock seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding mock data:', error);
    process.exit(1);
  }
};

seedData();
