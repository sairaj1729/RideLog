import mongoose from 'mongoose';

export const EXPENSE_CATEGORIES = [
  'fuel',
  'food',
  'stay',
  'transport',
  'activities',
  'other'
];

const expenseSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Expense title is required.'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters.'],
      maxlength: [100, 'Title cannot exceed 100 characters.']
    },
    amountPaise: {
      type: Number,
      required: true,
      validate: {
        validator: (v) => Number.isSafeInteger(v) && v > 0,
        message: 'Amount must be a positive safe integer in paise.'
      }
    },
    category: {
      type: String,
      required: true,
      enum: EXPENSE_CATEGORIES
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    splitAmong: {
      type: [mongoose.Schema.Types.ObjectId],
      required: true,
      validate: {
        validator: (arr) => {
          if (!Array.isArray(arr) || arr.length === 0) return false;
          const unique = new Set(arr.map((id) => id.toString()));
          return unique.size === arr.length;
        },
        message: 'splitAmong must contain at least one unique participant.'
      }
    },
    expenseDate: {
      type: Date,
      required: true,
      default: Date.now
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters.'],
      default: ''
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

expenseSchema.index({ trip: 1, expenseDate: -1 });
expenseSchema.index({ trip: 1, category: 1 });

export const Expense = mongoose.model('Expense', expenseSchema);
