import mongoose from "mongoose";



const connectDB = async () => {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
        const message = "Please define the MONGODB_URI environment variable";
        console.error(message);
        throw new Error(message);
    }

    let cached = (global as any).mongoose;
    if (!cached) {
        cached = (global as any).mongoose = { conn: null, promise: null };
    }

    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(MONGODB_URI).then((mongooseInstance) => {
            console.log("News DB Ready to break some news 📰");
            return mongooseInstance;
        });
    }

    try {
        cached.conn = await cached.promise;
    } catch (error) {
        cached.promise = null;
        console.error("Error connecting to DB:", error);
        throw error;
    }

    return cached.conn;
};

export default connectDB;