if(process.env.NODE_ENV != "production"){
require('dotenv').config();
}


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const Override = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const listings = require("./Routes/listing.js");
const reviews = require("./Routes/review.js");
const userRoute = require("./Routes/user.js");
const session = require("express-session");
const {MongoStore} = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require ("passport-local");
const User = require("./models/user.js");
//if(process.env.NODE_ENV != "production"){
//require('dotenv').config();

const dbUrl = process.env.ATLASDB_URL;
//const mongo = mongodb://127.0.0.1:27017/wanderlust;
main().then(() => {
    console.log("connected to db");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(dbUrl);
}
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(Override("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));


const store = MongoStore.create({
    mongoUrl:dbUrl,
    crypto:{
        secret:"mysecretcode",
    },
    touchAfter:24 * 3600,
});

store.on("error",(err)=>{
    console.log("ERROR in mongo SESSION",err);
});

const sessionOptions = {
    store:store,
    secret : "mysecretcode",
    saveUninitialized : true,
    resave : false,
    cookie:{
        expire : Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge : 7 * 24 * 60 * 60 * 1000,
        httpOnly : true,
    },
};

app.get("/", (req, res) => {
    res.redirect("/listings");
});
//app.get("/", (req,res) => {
  //  res.send("i am root node");
//});


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// app.get("/demouser", async (req,res)=>{
//     let fakeUser = new User({
//         email:"student@gmail.com",
//         username:"delta-student",
//     });
//     let registeredUser = await User.register(fakeUser, "helloworld");
//     res.send(registeredUser);
// });

app.use("/listings", listings);
app.use("/listings/:id/reviews", reviews);
app.use("/",userRoute);

app.all(/(.*)/,(req,res,next)=>{
    next(new ExpressError(404,"page not found"));
});

app.use((err,req,res,next)=>{
    let{statusCode=505,message="something went wrong"}=err;
    res.status(statusCode).render("listings/Error",{message});
});

app.listen(8080, () => {
    console.log("server is listening to port 8080");
});