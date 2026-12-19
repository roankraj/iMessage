import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import validator from 'validator';

export interface IUser {
  username: string;
  password: string;
  email: string;
  passwordUpdatedAt: Date;
  contacts: mongoose.Schema.Types.ObjectId[];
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
      required: true,
      select: false,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      validate: [validator.isEmail, 'Please provide a valid email'],
    },
    passwordUpdatedAt: {
      type: Date,
      default: Date.now,
    },
    contacts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Users' }],
  },
  { timestamps: true },
);

usersSchema.pre('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await bcrypt.hash(this.password, 12);
  this.passwordUpdatedAt = new Date();
});

export const Users = mongoose.model('Users', usersSchema);
