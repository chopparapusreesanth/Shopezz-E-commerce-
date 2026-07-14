import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import connectDB from '../config/db.js';

dotenv.config();

connectDB();

const products = [
  {
    name: 'Minimalist Leather Watch',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60',
    description: 'A sleek, minimalist timepiece featuring a genuine black leather strap, brushed steel casing, and scratch-resistant sapphire crystal dial. Perfect for both formal and casual settings.',
    brand: 'Chronos',
    category: 'Accessories',
    price: 129.99,
    countInStock: 15,
    rating: 4.8,
    numReviews: 12,
  },
  {
    name: 'Wireless Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=60',
    description: 'Immerse yourself in pure sound. Features hybrid active noise cancellation, custom-engineered 40mm dynamic drivers, up to 40 hours of battery life, and ultra-plush memory foam ear cups.',
    brand: 'Acoustix',
    category: 'Electronics',
    price: 299.99,
    countInStock: 8,
    rating: 4.9,
    numReviews: 24,
  },
  {
    name: 'Ultra-Packable Windbreaker',
    image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&auto=format&fit=crop&q=60',
    description: 'A feather-light wind and water-resistant jacket designed for the modern explorer. Packable into its own pocket with reflective accents and secure zipper compartments.',
    brand: 'AeroWear',
    category: 'Apparel',
    price: 89.99,
    countInStock: 20,
    rating: 4.5,
    numReviews: 18,
  },
  {
    name: 'Ceramic Desk Organizer',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&auto=format&fit=crop&q=60',
    description: 'Keep your workspaces tidy. Handcrafted from premium speckled clay, this three-slot organizer neatly holds pens, stationery, and small accessories in a compact, aesthetic format.',
    brand: 'Clay & Co.',
    category: 'Home & Living',
    price: 34.99,
    countInStock: 30,
    rating: 4.7,
    numReviews: 6,
  },
  {
    name: 'Mechanical Keyboard',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=60',
    description: 'Upgrade your typing experience. Built with a solid aluminum base, hot-swappable linear mechanical switches, custom double-shot PBT keycaps, and customizable RGB backlighting.',
    brand: 'ClickyTech',
    category: 'Electronics',
    price: 159.99,
    countInStock: 12,
    rating: 4.6,
    numReviews: 15,
  },
  {
    name: 'Stainless Steel Bottle',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=60',
    description: 'Double-walled vacuum insulated bottle keeps drinks ice-cold for 24 hours or steaming hot for 12 hours. Constructed from professional-grade stainless steel with a leak-proof cap.',
    brand: 'HydraFlow',
    category: 'Accessories',
    price: 24.99,
    countInStock: 45,
    rating: 4.7,
    numReviews: 32,
  },
];

const importData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    // Use User.create so passwords get hashed via pre-save hooks
    const createdUsers = await User.create([
      {
        name: 'Admin User',
        email: 'admin@shopez.com',
        password: 'adminpassword123',
        isAdmin: true,
      },
      {
        name: 'Regular Customer',
        email: 'customer@shopez.com',
        password: 'customerpassword123',
        isAdmin: false,
      },
    ]);

    const adminUser = createdUsers[0]._id;

    const sampleProducts = products.map((product) => {
      return { ...product, user: adminUser };
    });

    await Product.insertMany(sampleProducts);

    console.log('Data Imported successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error with data import: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    console.log('Data Destroyed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error with data destroy: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
