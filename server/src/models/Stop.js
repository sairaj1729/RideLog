import mongoose from 'mongoose';

const stopSchema = new mongoose.Schema(
  {
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Stop name is required.'],
      trim: true,
      minlength: [2, 'Stop name must be at least 2 characters.'],
      maxlength: [100, 'Stop name cannot exceed 100 characters.']
    },
    address: {
      type: String,
      trim: true,
      maxlength: [250, 'Address cannot exceed 250 characters.'],
      default: null
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters.'],
      default: null
    },
    arrivalAt: {
      type: Date,
      default: null
    },
    order: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Order must be a non-negative integer.'
      }
    }
  },
  {
    timestamps: true
  }
);

stopSchema.index({ trip: 1, order: 1 });

export const Stop = mongoose.model('Stop', stopSchema);
