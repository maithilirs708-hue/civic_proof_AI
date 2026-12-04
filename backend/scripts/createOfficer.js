const { connectToDatabase } = require("../src/config/db");
const { hashPassword } = require("../src/services/authService");
const User = require("../src/models/User");
const { env } = require("../src/config/env");
const { parse } = require("../src/validators/parse");
const { registerSchema } = require("../src/validators/authValidators");

async function main() {
  const { email, password } = parse(registerSchema, {
    email: process.env.OFFICER_EMAIL,
    password: process.env.OFFICER_PASSWORD,
  });
  await connectToDatabase(env.mongoUri);
  const { salt, hash } = await hashPassword(password);
  await User.create({
    email,
    passwordSalt: salt,
    passwordHash: hash,
    role: "Officer",
  });
  console.log("Officer account created.");
}

main()
  .catch((error) => {
    console.error(
      error.code === 11000
        ? "Unable to create officer account: that email is already registered."
        : "Unable to create officer account. Check the environment and database connection."
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = require("mongoose");
    await mongoose.disconnect();
  });
