const mongoose=require('mongoose');
mongoose.connect("mongodb://127.0.0.1:27017/miniproject");
const postSchema=mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
        //This tells Mongoose that the ID in the user field refers to a document from the user model.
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
// Every post has a user field that stores the ID of the user who created it.
// Every post has a likes array that stores the IDs of users who liked it.

module.exports=mongoose.model('post',postSchema); //Creates a Mongoose model named user using your schema
//then we will import this module in other javascript file

//This model allows you to perform database operations such as:
// - Creating users
// - Finding users
// - Updating users
// - Deleting users