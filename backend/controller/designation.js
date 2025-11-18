
const DesignationModel = require('../models/designation');
module.exports = {
    DesignationDetailspost: async (req, res) => {
    console.log(req.body)
    try {
      const {designation} = req.body;
      const result = new DesignationModel({
        designation:designation,

      });
      await result.save();
        return res.status(201).json({ message: 'Success', result });
    } catch (err) {
      res.status(400).json({
        err: err.message,
      });
    }
  },
  DesignationDetailsget: async (req, res) => {
    try{
      const result = await DesignationModel.find();
     res.status(200).json(result);
     return res
     }catch(err){
     res.status(400).json({
         err:err
      })
    }
  },
  DesignationDetailsupdate: async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
     const updatedWorkOrder = await DesignationModel.findByIdAndUpdate(id, updates, { new: true });
    if (updatedWorkOrder) {
      return res.status(200).json({ message: 'Designation updated successfully' });
    }
    return res.status(200).json(updatedWorkOrder);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
 },
 DesignationDetailsdelete: async (req, res) => {
    try{
        await DesignationModel.findByIdAndDelete(req.params.id);
      res.status(200).json({message:"Designation deleted successfully"});
    }catch(err){
      res.status(400).json({
          err:err
      })
    }
 }
};