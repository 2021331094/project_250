const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    isEmailVerified: { type: Boolean, default: false },
    emailVerifiedAt: { type: Date },
    bio: { type: String, default: "Add a bio" },
    location: { type: String },
    profilePicture: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400&auto=format&fit=crop&q=80",
    },
    coverPhoto: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&auto=format&fit=crop&q=80",
    },
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
    joinedDate: { type: Date, default: Date.now },
    images: [{ type: String }],
    preferences: {
      travelStyle: { type: String },
      preferredClimate: { type: String },
      language: { type: String },
    },
  },
  { timestamps: true }
); // Consider adding timestamps here

UserSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model("User", UserSchema);
module.exports = User;
