const Listing = require("./models/listing.js");
const review = require("./models/Review.js");  


module.exports.isLoggedIn = (req,res,next)=>{
if(!req.isAuthenticated()){
    req.session.redirectUrl = req.orignalUrl;
    req.flash("error","you must logged in first");
    return res.redirect("/login");
}
next();
};

module.exports.saveRedirectUrl = (req,res,next)=>{
    if( req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
};

module.exports.isOwner = async (req,res ,next)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
     if(! listing.owner.equals(res.locals.currUser._id)){
        req.flash("error","you dont have permission to edit");
        return res.redirect(`/listings/${id}`);
    }
    next();
};

module.exports.isReviewAuthor = async (req,res ,next)=>{
    let {id, reviewId} = req.params;
    let Review = await review.findById(reviewId);
     if(! Review.author.equals(res.locals.currUser._id)){
        req.flash("error","you are not the author of this review");
        return res.redirect(`/listings/${id}`);
    }
    next();
};