const mongoose = require('mongoose');
const {connect} = require("mongoose");
const connection = async()=>{
    try{
        await mongoose.connect("" , {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("mongoose connected");
    }catch (error){
        console.log("mongoose connect error", error);
    }
}
module.exports = connection;