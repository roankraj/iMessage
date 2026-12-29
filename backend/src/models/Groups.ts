import mongoose from 'mongoose';

export interface IGroup {
  name: string;
  participants: mongoose.Types.ObjectId[];
  groupPic: {
    url: string | null;
    public_id: string | null;
  };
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
    groupPic: {
      url: {
        type: String,
        default: null,
      },
      public_id: {
        type: String,
        default: null,
      },
    },
  },
  { timestamps: true },
);

export const Groups = mongoose.model('Groups', groupSchema);
