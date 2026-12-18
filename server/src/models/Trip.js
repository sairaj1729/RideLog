import mongoose from 'mongoose';

const participantSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    name: {
      type: String,
      required: [true, 'Participant name is required.'],
      trim: true,
      minlength: [1, 'Participant name is required.'],
      maxlength: [80, 'Participant name cannot exceed 80 characters.']
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null
    },
    role: {
      type: String,
      enum: ['owner', 'member', 'guest'],
      default: 'guest'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: true }
);

const tripSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Trip title is required.'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters.'],
      maxlength: [80, 'Title cannot exceed 80 characters.']
    },
    destination: {
      type: String,
      required: [true, 'Destination is required.'],
      trim: true,
      minlength: [2, 'Destination must be at least 2 characters.'],
      maxlength: [100, 'Destination cannot exceed 100 characters.']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters.'],
      default: ''
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required.']
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required.']
    },
    status: {
      type: String,
      enum: ['planned', 'ongoing', 'completed'],
      default: 'planned'
    },
    participants: {
      type: [participantSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'A trip must have at least one participant.'
      }
    }
  },
  {
    timestamps: true
  }
);

tripSchema.index({ 'participants.user': 1 });
tripSchema.index({ status: 1, startDate: -1 });

export const Trip = mongoose.model('Trip', tripSchema);
