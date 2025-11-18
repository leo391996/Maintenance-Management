
const SupplierModel = require('../models/supplier');
module.exports = {
    SupplierDetailspost: async (req, res) => {
    console.log(req.body)
    try {
      const {supplier,supplierid,contactnumber,address,mailid} = req.body;
      const result = new SupplierModel({
        supplierid:supplierid,
        supplier:supplier,
        contactnumber:contactnumber,
        address:address,
        mailid:mailid
      });
      await result.save();
        return res.status(201).json({ message: 'Success', result });
    } catch (err) {
      res.status(400).json({
        err: err.message,
      });
    }
  },
  SupplierDetailsget: async (req, res) => {
    try{
      const result = await SupplierModel.find();
     res.status(200).json(result);
     return res
     }catch(err){
     res.status(400).json({
         err:err
      })
    }
  },
  SupplierDetailsupdate: async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
     const updatedWorkOrder = await SupplierModel.findByIdAndUpdate(id, updates, { new: true });
    if (updatedWorkOrder) {
      return res.status(200).json({ message: 'Supplier updated successfully' });
    }
    return res.status(200).json(updatedWorkOrder);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
 },
 SupplierDetailsdelete: async (req, res) => {
    try{
        await SupplierModel.findByIdAndDelete(req.params.id);
      res.status(200).json({message:"Supplier deleted successfully"});
    }catch(err){
      res.status(400).json({
          err:err
      })
    }
 }
};