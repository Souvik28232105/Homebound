const mongoose = require("mongoose");
const Schema = mongoose.Schema;
let passportLocalMongoose = require("passport-local-mongoose");

// Fix for CommonJS vs ES Module import compatibility
if (passportLocalMongoose.default) {
    passportLocalMongoose = passportLocalMongoose.default;
}

const userSchema = new Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    }
});

userSchema.plugin(passportLocalMongoose, {
    usernameField: "email",
    usernameLowerCase: true,
    errorMessages: {
        UserExistsError: "An account with that email already exists.",
        MissingPasswordError: "Please enter a password.",
        IncorrectPasswordError: "Incorrect email or password.",
        IncorrectUsernameError: "Incorrect email or password."
    }
});

module.exports = mongoose.model("User", userSchema);