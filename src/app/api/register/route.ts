import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Category from '@/models/Category';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    await dbConnect();

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the user
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    // Seed default categories
    const defaultCategories = [
      { name: 'Salary', type: 'income' },
      { name: 'Freelance', type: 'income' },
      { name: 'Investments', type: 'income' },
      { name: 'Other Income', type: 'income' },
      { name: 'Food & Dining', type: 'expense' },
      { name: 'Rent & Housing', type: 'expense' },
      { name: 'Utilities', type: 'expense' },
      { name: 'Transportation', type: 'expense' },
      { name: 'Entertainment', type: 'expense' },
      { name: 'Shopping', type: 'expense' },
      { name: 'Healthcare', type: 'expense' },
      { name: 'Other Expense', type: 'expense' },
    ];

    const seededCategories = defaultCategories.map((cat) => ({
      ...cat,
      userId: user._id,
    }));

    await Category.insertMany(seededCategories);

    return NextResponse.json(
      { message: 'User registered successfully', userId: user._id },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during registration' },
      { status: 500 }
    );
  }
}
