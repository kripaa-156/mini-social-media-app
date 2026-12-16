const express=require('express');
const app=express();
const userModel=require("./models/user");
const postModel=require("./models/post");
const cookieParser = require('cookie-parser');
const bcrypt=require('bcrypt');
const jwt=require("jsonwebtoken");
const crypto = require('crypto')
const path=require("path");
const multerconfig=require("./config/multerconfig");


app.set("view engine","ejs");
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
app.use(express.static(path.join(__dirname,"public")));

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, path.join(__dirname, '/public/images/uploads'))
//   },
//   filename: function (req, file, cb) {
//     crypto.randomBytes(16, function (err, bytes) {
//         if (err) return cb(err)
//         const fn=bytes.toString("hex") + path.extname(file.originalname)
//         cb(null, fn);
//     })
//   }
// })
// const upload = multer({ storage: storage })

app.get('/',function(req,res){
    res.render("index");
});

// app.get("/test",(req,res)=>{
//     res.render("test");
// });

// app.post("/upload",upload.single("image"),(req,res)=>{
//     console.log(req.file);
// });

app.get('/login',function(req,res){
    res.render("login");
});

app.get('/profile',isLoggedIn,async(req,res)=>{
    let user=await userModel.findOne({email:req.user.email}).populate("posts");
    //this is because the posts weren't shown their ids were shown, so this is used to show the actual post from the ids
    res.render("profile",{user});
});

app.get('/like/:id',isLoggedIn,async(req,res)=>{
    let post=await postModel.findOne({_id:req.params.id}).populate("user");
    //this is because the posts weren't shown their ids were shown, so this is used to show the actual post from the ids
    if(post.likes.indexOf(req.user.userid)===-1){ //if user has not liked the post, then user can like the post
        post.likes.push(req.user.userid); //post ke likes array me we put user_id
    }
    else{ //else user can dislike the post
        post.likes.splice(post.likes.indexOf(req.user.userid),1); //splice means remove (1 means remove one person)
    }
    
    await post.save();
    res.redirect("/profile");
});

app.get('/edit/:id',isLoggedIn,async(req,res)=>{
    let post=await postModel.findOne({_id:req.params.id}).populate("user");
    res.render("edit",{post});
});

app.post('/update/:id',isLoggedIn,async(req,res)=>{
    let post=await postModel.findOneAndUpdate({_id:req.params.id},{content:req.body.content});
    res.redirect("/profile");
});

app.post('/delete/:id', isLoggedIn, async (req, res) => {
    let post = await postModel.findOneAndDelete({
        _id: req.params.id,
        user: req.user.userid
    });
    await userModel.updateOne(
        { _id: req.user.userid },
        { $pull: { posts: post._id } }
    );
    res.redirect("/profile");
});

app.post('/post',isLoggedIn,async(req,res)=>{
    let user=await userModel.findOne({email:req.user.email})
    let {content}=req.body;
    let post=await postModel.create({
        user:user._id,
        content
    });
    user.posts.push(post._id);
    await user.save();
    res.redirect("/profile")
});

app.post('/register',async(req,res)=>{
    let {email,password,username,name,age}=req.body; 

    let user=await userModel.findOne({email});
    if(user) return res.status(500).send("user already registered");

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt,async (err,hash)=>{ //here, password=req.body.password but above we have already taken out req.body.password as password in the array
            let user=await userModel.create({
                username,
                email,
                name,
                age,
                password:hash
            });
            //jwt.sign(payload,secret)
            let token=jwt.sign({email:email, userid:user._id},"shhhh");
            res.cookie("token",token);
            res.send("registered");
        });
    }); 
});

app.post('/login',async(req,res)=>{
    let {email,password}=req.body;

    let user=await userModel.findOne({email});
    if(!user) return res.status(500).send("something went wrong");

    //here bcrypt is comparing new password and old password
    bcrypt.compare(password,user.password, function(err,result){
        if(result){
            let token=jwt.sign({email:email, userid:user._id},"shhhh");
            res.cookie("token",token);
            res.status(200).redirect("/profile");
        } 
        else res.redirect("/login");
    })

});  

app.get('/logout',function(req,res){
    res.cookie("token","");
    res.redirect("/login");
});

// //middleware
// //we can create protected route using this middleware 
// function isLoggedIn(req,res,next){
//     if(req.cookies.token==="") res.redirect("/login"); //if the value thats coming from browser to token is blank
//     else{
//         let data= jwt.verify(req.cookies.token,"shhhh"); //the email and user id we set above in line 24 will be available in data 
//         req.user=data;   //request ke andar ek property banao user and put data there 
//         //see its user in line 24, after goinging to profile, the user goes tpo the middleware IsLoggesIn, and then to req, where it gets the data stored
//         next();
//     }
// }
// //the use of this middle ware is that if we log in and then see profile, it will show us the user and password etc, but once we log put and then go to profile, it will ask us to login first

function isLoggedIn(req,res,next){
    if(!req.cookies.token){
        return res.redirect("/login");
    }
    let data = jwt.verify(req.cookies.token,"shhhh");
    req.user = data;
    next();
}


app.listen(3000);


