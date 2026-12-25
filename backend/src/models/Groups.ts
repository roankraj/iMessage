import mongoose from 'mongoose';

export interface IGroup {
  name: string;
  participants: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const groupSchema = new mongoose.Schema<IGroup>(
  {
    name: {
      type: String,
      required: true,
    },
    participants: [{ type: mongoose.Types.ObjectId, ref: 'Users' }],
  },
  { timestamps: true },
);

export const Groups = mongoose.model('Groups', groupSchema);
