const mongoose = require('mongoose');

const connection = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("mongoose connected");
    } catch (error) {
        console.error("mongoose connect error:", error.message);
    }
}

module.exports = connection;
