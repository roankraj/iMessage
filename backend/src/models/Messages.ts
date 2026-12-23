import mongoose from 'mongoose';

export interface IMessage {
  roomId: string;
  sender: mongoose.Types.ObjectId;
  text: String;
  createdAt: Date;
  updatedAt: Date;
}

const messagesSchema = new mongoose.Schema<IMessage>(
  {
    roomId: {
      type: String,
      required: true,
    },
    sender: {
      type: mongoose.Types.ObjectId,
      ref: 'Users',
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
  },
  { timestamps: true },
);

export const Messages = mongoose.model('Messages', messagesSchema);
