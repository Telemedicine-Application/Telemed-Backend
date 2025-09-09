import mongoose from "mongoose";

// FUNCTION to connect with the database(Atlas)


export const connectDb = async()=>{
    try{

        mongoose.connection.on('connected', ()=> console.log('database connected'))

        await mongoose.connect(`${process.env.MONGODB_URI}/sehatsaathi`)
    }
    catch(error)
    {
        console.log('error occured' + error);
        
    }
}