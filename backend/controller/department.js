
const DeaprtmentModel = require('../models/department');
module.exports = {
  DeaprtmentDetailspost: async (req, res) => {
    console.log(req.body)
    try {
      const {department} = req.body;
      const result = new DeaprtmentModel({
        department:department,

      });
      await result.save();
        return res.status(201).json({ message: 'Success', result });
    } catch (err) {
      res.status(400).json({
        err: err.message,
      });
    }
  },
  DeaprtmentDetailsget: async (req, res) => {
    try{
      const result = await DeaprtmentModel.find();
     res.status(200).json(result);
     return res
     }catch(err){
     res.status(400).json({
         err:err
      })
    }
  },
  DeaprtmentDetailsupdate: async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
     const updatedWorkOrder = await DeaprtmentModel.findByIdAndUpdate(id, updates, { new: true });
    if (updatedWorkOrder) {
      return res.status(200).json({ message: 'Deaprtment updated successfully' });
    }
    return res.status(200).json(updatedWorkOrder);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
 },
 DeaprtmentDetailsdelete: async (req, res) => {
    try{
        await DeaprtmentModel.findByIdAndDelete(req.params.id);
      res.status(200).json({message:"Deaprtment deleted successfully"});
    }catch(err){
      res.status(400).json({
          err:err
      })
    }
 }
};