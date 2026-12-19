export const coupons = [
  { code:"FLAT200", title:"Flat ₹200 off", description:"For a bigger streetwear haul.", minOrder:1499, expiry:"2027-12-31", type:"flat", value:200, maxDiscount:200 },
  { code:"SAVE15", title:"Save 15%", description:"Get 15% off, capped at ₹300.", minOrder:999, expiry:"2027-12-31", type:"percent", value:15, maxDiscount:300 },
  { code:"FIRST100", title:"A fresh start", description:"₹100 off your first selected haul.", minOrder:499, expiry:"2027-12-31", type:"flat", value:100, maxDiscount:100 },
  { code:"STREET10", title:"Street price", description:"10% off, up to ₹150.", minOrder:799, expiry:"2027-12-31", type:"percent", value:10, maxDiscount:150 },
  { code:"BIG500", title:"Big bag benefit", description:"₹500 off large orders.", minOrder:3999, expiry:"2027-12-31", type:"flat", value:500, maxDiscount:500 },
  { code:"EXPIRED10", title:"Old code", description:"This promotion has ended.", minOrder:499, expiry:"2025-12-10", type:"percent", value:10, maxDiscount:100 }
];
