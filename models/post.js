const mongoose=require('mongoose');
mongoose.connect("mongodb://127.0.0.1:27017/miniproject");
const postSchema=mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    },
    date:{
        type:Date,
        default:Date.now
    },
    content:String,
    likes:[
        {type:mongoose.Schema.Types.ObjectId, ref:"user"}
    ]
})
module.exports=mongoose.model('post',postSchema); //Creates a Mongoose model named user using your schema
//then we will import this module in other javascript file

//This model allows you to perform database operations such as:
// - Creating users
// - Finding users
// - Updating users
// - Deleting users