const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const review = require("./Review.js");

const ListingSchema = new Schema({
 title : {
    type:String,
    required:true,
 },
 description : String,
 image:{
   url:String,
   filename:String,
 },
// image :{

//   filename: {
//     type: String,
//     default: "listingimage"
//   },
//     url: {
//      type: String,
//      default: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600",
//       set: (v) =>
//       v === "" ?
//       "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600" :
//       v
// },

price:Number,
location:String,
country:String,
reviews :[
  {
    type: Schema.Types.ObjectId,
    ref:"Review",
  }
],
owner : {
    type : Schema.Types.ObjectId,
    ref :"User",
},

});

ListingSchema.post("findOneAndDelete",async(listing)=>{
  if(listing){
  await review.deleteMany({id:{$in:listing.reviews}});
  }
});

const Listing = mongoose.model("Listing",ListingSchema);
module.exports = Listing;