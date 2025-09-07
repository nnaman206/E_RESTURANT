import {express} from "express";
const app=express();

app.post("/api/res/register",async(req,res)=>
{
    try{
       const {name,email,password}=req.body;
        if(!name || !email || !password){
            return res.status(400).json({msg:"Not all fields have been entered."});
        }
        let existingUser=await User.findOne({email});

        if(existingUser){
            console.log("User already exists",existingUser);
            return res.status(400).json({msg:"An account with this email already exists."});
        }
        let hashPass=await bcrypt.hash(password,10);
        let newUser=await User.create({
            name,
            email,
            password:hashPass
        });
        console.log("User created",newUser);
        return res.status(201).json(newUser);
    }catch(err){
        console.error("Error during registration",err);
        return res.status(500).json({msg:"NOT ABLE TO ENTER IN TRY BOLCK BACKEND"});
    }
});
app.post("/api/res/login",async(req,res)=>{
    try{
      const {email,password}=req.body;
      if(!email || !password){
        return res.status(400).json({msg:"Not all fields have been entered."});
      }
      const existingUser=await User.findOne({email});
      if(!existingUser){
        return res.status(400).json({msg:"No account with this email has been registered."});
      }
      const passCheck=await bcrypt.compare(password,existingUser.password);
      if(!passCheck){
        return res.status(400).json({msg:"Invalid credentials."});
      }
      console.log("User logged in",existingUser);
      return res.status(200).json(existingUser);
    }catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "LOGIN FAIL FROM BACKEND." });
  }
});

// Create an order for a user (items is an array)
app.post("/api/res/orders/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { items } = req.body; // [{ itemName, price, quantity, total? }, ...]

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ msg: "items (non-empty array) is required" });
    }

    const order = await Order.create({ userId, items });
    return res.status(201).json(order);
  } catch (err) {
    console.error("Error creating order", err);
    return res.status(500).json({ msg: "Error creating order" });
  }
});
app.get("/api/res/menuSelect/:userId", async (req, res) => { 
  try {
    const { userId } = req.params;

    const menuItems = await Menu.find({ userId }).populate("userId", "name email");

    if (!menuItems.length) {
      return res.status(404).json({ msg: "No menu items found for this user" });
    }

    res.status(200).json(menuItems);
  } catch (err) {
    console.error("Error fetching menu items", err);
    res.status(500).json({ msg: "Error fetching menu items" });
  }
});
app.get("/api/res/orderByUser/:userId",async(req,res)=>{
   try{
    const {userId}=req.params;
    const orders=await Order.find({userId}).populate("userId");
    if(!orders.length){
        return res.status(404).json({msg:"No orders found for this user"});
    }
     return res.status(200).json(orders);   
   }catch(err){
    console.error("Error fetching orders", err);
    res.status(500).json({ msg: "Error fetching orders" });
   }
});

app.put("/api/res/orders/approveRequest/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    order.status = "approved";
    await order.save();

    await User.findByIdAndUpdate(order.userId, {
      $push: {
        approvedOrders: { orderId: order._id }
      }
    });

    res.status(200).json({ msg: "Order approved and user updated", order });
  } catch (err) {
    console.error("Error approving order:", err);
    res.status(500).json({ msg: "Error approving order" });
  }
});

app.get("/api/user/approvedOrders/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).populate("approvedOrders.orderId");
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.status(200).json(user.approvedOrders);
  } catch (err) {
    console.error("Error fetching approved orders:", err);
    res.status(500).json({ msg: "Error fetching approved orders" });
  }
});
app.get("/api/staff/orders/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ userId, status: "approved" })
      .populate("userId", "fullName email")
      .lean();

    if (!orders.length) {
      return res.status(404).json({ msg: "No approved orders found for this user" });
    }

    res.status(200).json(orders);
  } catch (err) {
    console.error("Error fetching staff orders:", err);
    res.status(500).json({ msg: "Error fetching staff orders" });
  }
});
// Example of a route you would need to add
app.put("/api/admin/orders/:orderId/assign-staff", async (req, res) => {
  try {
    const { orderId } = req.params;
    const { staffId } = req.body; // Admin would send the ID of the staff to assign

    // 1. Find the order and the user associated with it
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    // 2. Find the staff member to ensure they exist
    const staff = await Staff.findOne({ staffId: staffId });
    if (!staff) {
        return res.status(404).json({ msg: "Staff not found" });
    }

    // 3. Update the User document with the allotted staff
    await User.findByIdAndUpdate(order.userId, {
      $push: {
        staffAllotted: {
          staffId: staff.staffId,
          staffName: staff.staffName,
          role: staff.role
        }
      }
    });

    res.status(200).json({ msg: "Staff assigned successfully" });
  } catch (err) {
    console.error("Error assigning staff:", err);
    res.status(500).json({ msg: "Error assigning staff" });
  }
});



