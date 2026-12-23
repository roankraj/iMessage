import mongoose from 'mongoose';

export interface IRequest {
  sender: mongoose.Types.ObjectId;
  receiver: mongoose.Types.ObjectId;
  status: 'accepted' | 'rejected' | 'pending' | 'cancelled';
}

const requestSchema = new mongoose.Schema<IRequest>(
  {
    sender: {
      type: mongoose.Types.ObjectId,
      ref: 'Users',
      trim: true,
    },
    receiver: {
      type: mongoose.Types.ObjectId,
      ref: 'Users',
      trim: true,
    },
    status: {
      type: String,
      enum: ['accepted', 'rejected', 'pending', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

export const Requests = mongoose.model('Requests', requestSchema);
