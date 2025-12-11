import mongoose from "mongoose";

const UserRules = {
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
  },
  password: {
    type: String,
    required: true,
    minLength: 7,
  },
  confirm: {
    type: String,
    required: true,
    minLength: 7,
    validate: [
      function () {
        return this.password === this.confirm;
      },
      "Password and confirm password must match",
    ],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  isPremium: {
    type: Boolean,
    default: false,
  },
  role: {
    type: String,
    enum: ["user","admin", "user2", "user3"],
  },
};

const UserSchema = new mongoose.Schema(UserRules);

// Hooks
UserSchema.pre("save", function () {
  console.log("pre hook is called");
  this.confirm = undefined;
});

// Remove sensitive/internal fields when converting to JSON
UserSchema.set("toJSON", {
  transform: function (doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const UserModel = mongoose.model("User", UserSchema);

export default UserModel;
