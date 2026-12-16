const mongoose=require('mongoose');
mongoose.connect("mongodb://127.0.0.1:27017/miniproject");
const userSchema=mongoose.Schema({
    username:String,
    name:String,
    age:Number,
    email:String,
    password:String,
    profilepic:{
        type:String,
        default:"default.jpg"
    },
    posts:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"post"
        }
    ]
});
module.exports=mongoose.model('user',userSchema); //Creates a Mongoose model named user using your schema then we will import this module in other javascript file
//It creates a Mongoose model named user. By default, Mongoose maps this model to a MongoDB collection named users

//This model allows you to perform database operations such as:
// - Creating users
// - Finding users
// - Updating users
// - Deleting users