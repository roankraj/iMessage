import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import validator from 'validator';

export interface IUser {
  username: string;
  password?: string;
  email: string;
  passwordChangedAt: Date;
  contacts: mongoose.Types.ObjectId[];
  groups: mongoose.Types.ObjectId[];
  role: 'user' | 'admin';
  profilePic: {
    url: string | null;
    public_id: string | null;
  };
  isVerified: boolean;
  verifyToken?: string | undefined;
  verifyExpires?: Date | undefined;
  googleId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const usersSchema = new mongoose.Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      unique: true,
    },
    password: {
      type: String,
      required: function (this: IUser) {
        return !this.googleId;
      },
      select: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      validate: [validator.isEmail, 'Please provide a valid email'],
    },
    passwordChangedAt: {
      type: Date,
      default: Date.now,
    },
    contacts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Users' }],
    groups: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Groups' }],
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    profilePic: {
      url: {
        type: String,
        default: null,
      },
      public_id: {
        type: String,
        default: null,
      },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verifyToken: {
      type: String,
      select: false,
    },
    verifyExpires: {
      type: Date,
      select: false,
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  { timestamps: true },
);

usersSchema.pre('save', async function () {
  if (!this.isModified('password') || !this.password) return;

  this.password = await bcrypt.hash(this.password, 12);
  this.passwordChangedAt = new Date();
});

export const Users = mongoose.model('Users', usersSchema);
