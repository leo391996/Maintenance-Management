
const GroupModel = require('../models/group');
module.exports = {
  GroupDetailspost: async (req, res) => {
    console.log(req.body)
    try {
      const {group} = req.body;
      const result = new GroupModel({
        group:group,

      });
      await result.save();
        return res.status(201).json({ message: 'Success', result });
    } catch (err) {
      res.status(400).json({
        err: err.message,
      });
    }
  },
  GroupDetailsget: async (req, res) => {
    try{
      const result = await GroupModel.find();
     res.status(200).json(result);
     return res
     }catch(err){
     res.status(400).json({
         err:err
      })
    }
  },
  GroupDetailsupdate: async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  try {
     const updatedWorkOrder = await GroupModel.findByIdAndUpdate(id, updates, { new: true });
    if (updatedWorkOrder) {
      return res.status(200).json({ message: 'Deaprtment updated successfully' });
    }
    return res.status(200).json(updatedWorkOrder);
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error' });
  }
 },
 GroupDetailsdelete: async (req, res) => {
    try{
        await GroupModel.findByIdAndDelete(req.params.id);
      res.status(200).json({message:"Deaprtment deleted successfully"});
    }catch(err){
      res.status(400).json({
          err:err
      })
    }
 }
};