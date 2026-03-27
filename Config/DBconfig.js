let mongoose = require('mongoose');


async function ConnectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Database Connected Successfully");
    } catch (error) {
        console.log("Error", error.message);
    }
}

module.exports = ConnectDB;